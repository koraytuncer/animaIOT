import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AUTH_SESSION_HEADER, refreshCookieName } from '@repo/types';
import { AuthController } from './auth.controller';
import { AuthCookieService, parseCookieHeader, REFRESH_COOKIE_PATH } from './auth-cookie.service';
import { MESSAGES } from '../../common/messages';

/** Tarayıcı (cookie) ve mobil (gövde) akışlarını gerçek Express/Mongo olmadan doğrular. */
describe('cookie tabanlı oturum', () => {
  const buildConfig = (env: Record<string, string | undefined> = {}) => ({
    get: jest.fn((key: string, fallback?: string) => env[key] ?? fallback),
  });

  const buildReq = (headers: Record<string, string> = {}) => ({ headers }) as unknown as Request;

  const buildRes = () => {
    const res = { cookie: jest.fn(), clearCookie: jest.fn() };
    return res as unknown as Response & typeof res;
  };

  const DEV_ENV = { CORS_ORIGINS: 'http://localhost:5173,http://localhost:5174' };

  function setup(env: Record<string, string | undefined> = DEV_ENV) {
    const cookies = new AuthCookieService(buildConfig(env) as never);
    const authService = {
      login: jest.fn().mockResolvedValue({
        access_token: 'access-1',
        refresh_token: 'refresh-1',
        user: { id: 'u1' },
      }),
      refresh: jest.fn().mockResolvedValue({ access_token: 'access-2', refresh_token: 'refresh-2' }),
      logout: jest.fn().mockResolvedValue(undefined),
      changePassword: jest
        .fn()
        .mockResolvedValue({ access_token: 'access-3', refresh_token: 'refresh-3' }),
    };
    const controller = new AuthController(authService as never, cookies, {} as never);
    return { cookies, authService, controller };
  }

  describe('parseCookieHeader', () => {
    it('birden çok cookie ve kodlanmış değerleri ayrıştırır', () => {
      expect(parseCookieHeader('a=1; animaiot_rt_user=abc%20def; b="q"')).toEqual({
        a: '1',
        animaiot_rt_user: 'abc def',
        b: 'q',
      });
      expect(parseCookieHeader(undefined)).toEqual({});
    });
  });

  describe('giriş', () => {
    it('cookie modunda refresh token gövdeden çıkar, httpOnly cookie olarak yazılır', async () => {
      const { controller } = setup();
      const res = buildRes();

      const body = await controller.login(
        { email: 'a@b.co', password: 'x' },
        buildReq({ [AUTH_SESSION_HEADER]: 'admin' }),
        res,
      );

      expect(body).toEqual({ access_token: 'access-1', user: { id: 'u1' } });
      expect(res.cookie).toHaveBeenCalledWith(
        refreshCookieName('admin'),
        'refresh-1',
        expect.objectContaining({
          httpOnly: true,
          sameSite: 'strict',
          path: REFRESH_COOKIE_PATH,
          secure: false,
        }),
      );
    });

    it('başlık yoksa (mobil) refresh token gövdede döner, cookie yazılmaz', async () => {
      const { controller } = setup();
      const res = buildRes();

      const body = await controller.login({ email: 'a@b.co', password: 'x' }, buildReq(), res);

      expect(body).toMatchObject({ access_token: 'access-1', refresh_token: 'refresh-1' });
      expect(res.cookie).not.toHaveBeenCalled();
    });

    it('bilinmeyen oturum türü cookie modunu açmaz', async () => {
      const { controller } = setup();
      const res = buildRes();
      const body = await controller.login(
        { email: 'a@b.co', password: 'x' },
        buildReq({ [AUTH_SESSION_HEADER]: 'root' }),
        res,
      );
      expect(body).toHaveProperty('refresh_token');
      expect(res.cookie).not.toHaveBeenCalled();
    });

    it('production + SameSite=None: cookie Secure olur', async () => {
      const { controller } = setup({
        ...DEV_ENV,
        NODE_ENV: 'production',
        AUTH_COOKIE_SAMESITE: 'none',
        AUTH_COOKIE_DOMAIN: '.example.com',
      });
      const res = buildRes();
      await controller.login(
        { email: 'a@b.co', password: 'x' },
        buildReq({ [AUTH_SESSION_HEADER]: 'user' }),
        res,
      );
      expect(res.cookie).toHaveBeenCalledWith(
        refreshCookieName('user'),
        'refresh-1',
        expect.objectContaining({ secure: true, sameSite: 'none', domain: '.example.com' }),
      );
    });
  });

  describe('yenileme', () => {
    it('cookie modunda token cookie’den okunur, döndürülen yenisi cookie’ye yazılır', async () => {
      const { controller, authService } = setup();
      const res = buildRes();

      const body = await controller.refresh(
        {},
        buildReq({
          [AUTH_SESSION_HEADER]: 'user',
          origin: 'http://localhost:5173',
          cookie: `${refreshCookieName('partner')}=other; ${refreshCookieName('user')}=refresh-1`,
        }),
        res,
      );

      // Yalnızca istenen oturum türünün cookie'si kullanılır (aynı origin'de partner de olabilir)
      expect(authService.refresh).toHaveBeenCalledWith('refresh-1');
      expect(body).toEqual({ access_token: 'access-2' });
      expect(res.cookie).toHaveBeenCalledWith(
        refreshCookieName('user'),
        'refresh-2',
        expect.objectContaining({ httpOnly: true }),
      );
    });

    it('cookie modunda gövdedeki token yok sayılır; cookie yoksa 401', async () => {
      const { controller, authService } = setup();
      await expect(
        controller.refresh(
          { refresh_token: 'from-body' },
          buildReq({ [AUTH_SESSION_HEADER]: 'user', origin: 'http://localhost:5173' }),
          buildRes(),
        ),
      ).rejects.toThrow(new UnauthorizedException(MESSAGES.auth.error.invalidRefreshToken));
      expect(authService.refresh).not.toHaveBeenCalled();
    });

    it('izinli olmayan Origin reddedilir (CSRF)', async () => {
      const { controller, authService } = setup();
      await expect(
        controller.refresh(
          {},
          buildReq({
            [AUTH_SESSION_HEADER]: 'user',
            origin: 'https://evil.example',
            cookie: `${refreshCookieName('user')}=refresh-1`,
          }),
          buildRes(),
        ),
      ).rejects.toThrow(new ForbiddenException(MESSAGES.auth.error.untrustedOrigin));
      expect(authService.refresh).not.toHaveBeenCalled();
    });

    it('production’da Origin başlığı yoksa reddedilir', async () => {
      const { controller } = setup({ ...DEV_ENV, NODE_ENV: 'production' });
      await expect(
        controller.refresh(
          {},
          buildReq({
            [AUTH_SESSION_HEADER]: 'user',
            cookie: `${refreshCookieName('user')}=refresh-1`,
          }),
          buildRes(),
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('geçersiz/yeniden kullanılmış token: tarayıcıdaki cookie silinir', async () => {
      const { controller, authService } = setup();
      authService.refresh.mockRejectedValue(
        new UnauthorizedException(MESSAGES.auth.error.refreshTokenReused),
      );
      const res = buildRes();

      await expect(
        controller.refresh(
          {},
          buildReq({
            [AUTH_SESSION_HEADER]: 'admin',
            origin: 'http://localhost:5174',
            cookie: `${refreshCookieName('admin')}=stolen`,
          }),
          res,
        ),
      ).rejects.toThrow(UnauthorizedException);
      expect(res.clearCookie).toHaveBeenCalledWith(
        refreshCookieName('admin'),
        expect.objectContaining({ path: REFRESH_COOKIE_PATH }),
      );
    });

    it('gövde modunda (mobil) token gövdeden alınır ve çift gövdede döner', async () => {
      const { controller, authService } = setup();
      const res = buildRes();

      const body = await controller.refresh({ refresh_token: 'refresh-1' }, buildReq(), res);

      expect(authService.refresh).toHaveBeenCalledWith('refresh-1');
      expect(body).toEqual({ access_token: 'access-2', refresh_token: 'refresh-2' });
      expect(res.cookie).not.toHaveBeenCalled();
    });

    it('gövde modunda token yoksa 401', async () => {
      const { controller } = setup();
      await expect(controller.refresh({}, buildReq(), buildRes())).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('çıkış ve parola değişimi', () => {
    it('cookie modunda çıkış: cookie’deki token iptal edilir ve cookie silinir', async () => {
      const { controller, authService } = setup();
      const res = buildRes();

      await controller.logout(
        {},
        buildReq({
          [AUTH_SESSION_HEADER]: 'partner',
          origin: 'http://localhost:5173',
          cookie: `${refreshCookieName('partner')}=refresh-1`,
        }),
        res,
      );

      expect(authService.logout).toHaveBeenCalledWith('refresh-1');
      expect(res.clearCookie).toHaveBeenCalledWith(refreshCookieName('partner'), expect.anything());
    });

    it('gövde modunda çıkış: gövdedeki token iptal edilir', async () => {
      const { controller, authService } = setup();
      const res = buildRes();
      await controller.logout({ refresh_token: 'refresh-1' }, buildReq(), res);
      expect(authService.logout).toHaveBeenCalledWith('refresh-1');
      expect(res.clearCookie).not.toHaveBeenCalled();
    });

    it('parola değişimi cookie modunda yeni refresh token’ı cookie’ye yazar', async () => {
      const { controller } = setup();
      const res = buildRes();
      const req = Object.assign(buildReq({ [AUTH_SESSION_HEADER]: 'user' }), {
        user: { userId: 'u1' },
      });

      const body = await controller.changePassword(
        req as never,
        { currentPassword: 'old-pass-1', newPassword: 'new-pass-1' },
        res,
      );

      expect(body).toEqual({ access_token: 'access-3' });
      expect(res.cookie).toHaveBeenCalledWith(
        refreshCookieName('user'),
        'refresh-3',
        expect.anything(),
      );
    });
  });
});
