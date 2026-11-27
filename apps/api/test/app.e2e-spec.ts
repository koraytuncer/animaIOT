import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import {
  AUTH_SESSION_HEADER,
  LANG_HEADER,
  refreshCookieName,
  type ApiResponse,
  type AuthResult,
  type AuthUserProfile,
  type TokenResponse,
} from '@repo/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { E2E_ADMIN } from './global-setup';

/**
 * Uçtan uca: gerçek AppModule + bellek içi MongoDB replica set (global-setup.ts).
 * Uygulama dosya başına bir kez kurulur — login/register uçlarındaki hız sınırı
 * (dakikada 5) aşılmasın diye her uç bu dosyada en fazla 5 kez çağrılır.
 */
/** Standart yanıt zarfı — supertest gövdesi `any` döner, testlerde tipli okunur. */
const envelope = <T = unknown>(res: request.Response) => res.body as ApiResponse<T>;

describe('AnimaIOT API (e2e)', () => {
  let app: INestApplication<App>;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  describe('health', () => {
    it('GET /api/health — liveness zarfla döner', async () => {
      const res = await http().get('/api/health').expect(200);
      expect(envelope(res)).toMatchObject({ success: true, data: { status: 'ok' } });
    });

    it('GET /api/health/ready — veritabanı ve firmware deposu hazır', async () => {
      const res = await http().get('/api/health/ready').expect(200);
      expect(envelope(res).data).toMatchObject({
        status: 'ok',
        info: { database: { status: 'up' }, firmwareStorage: { status: 'up' } },
      });
    });

    it('GET /api/health/info — JWT olmadan 401', async () => {
      await http().get('/api/health/info').expect(401);
    });
  });

  describe('auth — gövde modu (mobil)', () => {
    const user = {
      firstName: 'E2E',
      lastName: 'Kullanıcı',
      email: 'farmer@animaiot.test',
      password: 'FarmerPass!1',
    };
    let accessToken: string;
    let refreshToken: string;

    it('register token çifti ve profil döner', async () => {
      const res = await http().post('/api/auth/register').send(user).expect(201);

      const { success, data } = envelope<AuthResult>(res);
      expect(success).toBe(true);
      expect(typeof data.access_token).toBe('string');
      expect(typeof data.refresh_token).toBe('string');
      expect(data.user).toMatchObject({ email: user.email, accountType: 'individual' });
      accessToken = data.access_token;
      refreshToken = data.refresh_token!;
    });

    it('aynı e-postayla ikinci kayıt 409', async () => {
      await http().post('/api/auth/register').send(user).expect(409);
    });

    it('geçersiz gövde 400 ve seçilen dilde mesaj döner', async () => {
      const res = await http()
        .post('/api/auth/register')
        .set(LANG_HEADER, 'en')
        .send({ ...user, email: 'not-an-email', password: '123' })
        .expect(400);

      const { success, message } = envelope(res);
      expect(success).toBe(false);
      expect(typeof message).toBe('string');
      expect(message).not.toMatch(/^validation\./);
    });

    it('GET /api/auth/me — access token ile profil, token olmadan 401', async () => {
      const res = await http()
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
      expect(envelope<AuthUserProfile>(res).data?.email).toBe(user.email);

      await http().get('/api/auth/me').expect(401);
    });

    let rotatedRefreshToken: string;

    it('refresh rotasyonu (transaction) yeni çift verir; kullanılmış token tekrar gelirse reddedilir', async () => {
      const rotated = await http()
        .post('/api/auth/refresh')
        .send({ refresh_token: refreshToken })
        .expect(201);
      rotatedRefreshToken = envelope<TokenResponse>(rotated).data.refresh_token!;
      expect(rotatedRefreshToken).toEqual(expect.any(String));
      expect(rotatedRefreshToken).not.toBe(refreshToken);

      // Reuse detection: kullanılmış token reddedilir.
      await http().post('/api/auth/refresh').send({ refresh_token: refreshToken }).expect(401);
    });

    // Regresyon: `@Prop({ type: Types.ObjectId })` alanları Mixed olduğundan string userId ile
    // yapılan iptal sorgusu eşleşmiyordu; RefreshTokenService id'yi artık ObjectId'ye çeviriyor.
    it('reuse tespitinden sonra rotasyonla alınan token da iptal edilmiş olmalı', async () => {
      await http()
        .post('/api/auth/refresh')
        .send({ refresh_token: rotatedRefreshToken })
        .expect(401);
    });

    it('login yanlış parolada 401, doğru parolada yeni oturum', async () => {
      await http()
        .post('/api/auth/login')
        .send({ email: user.email, password: 'wrong-password' })
        .expect(401);

      const res = await http()
        .post('/api/auth/login')
        .send({ email: user.email, password: user.password })
        .expect(201);
      expect(envelope<AuthResult>(res).data?.refresh_token).toEqual(expect.any(String));
    });
  });

  describe('auth — cookie modu (web/admin)', () => {
    const origin = 'http://localhost:5173';
    const cookieName = refreshCookieName('admin');

    function readRefreshCookie(res: request.Response): string | undefined {
      const raw = res.headers['set-cookie'] as unknown as string[] | undefined;
      return raw?.find((c) => c.startsWith(`${cookieName}=`));
    }

    it('ilk süper admin env’den kurulur; refresh token gövdede değil httpOnly cookie’de döner', async () => {
      const login = await http()
        .post('/api/auth/login')
        .set(AUTH_SESSION_HEADER, 'admin')
        .send(E2E_ADMIN)
        .expect(201);

      const session = envelope<AuthResult>(login).data;
      expect(session.access_token).toEqual(expect.any(String));
      expect(session.refresh_token).toBeUndefined();
      expect(session.user).toMatchObject({ email: E2E_ADMIN.email, accountType: 'admin' });

      const cookie = readRefreshCookie(login);
      expect(cookie).toMatch(/HttpOnly/i);

      // Admin rolü korumalı uca erişir.
      await http()
        .get('/api/health/info')
        .set('Authorization', `Bearer ${session.access_token}`)
        .expect(200);

      const cookiePair = cookie!.split(';')[0];
      const refreshed = await http()
        .post('/api/auth/refresh')
        .set(AUTH_SESSION_HEADER, 'admin')
        .set('Origin', origin)
        .set('Cookie', cookiePair)
        .send({})
        .expect(201);
      expect(envelope<TokenResponse>(refreshed).data?.access_token).toEqual(expect.any(String));
      expect(readRefreshCookie(refreshed)).toBeDefined();
    });

    it('güvenilmeyen Origin’den cookie ile refresh 403', async () => {
      await http()
        .post('/api/auth/refresh')
        .set(AUTH_SESSION_HEADER, 'admin')
        .set('Origin', 'https://evil.example')
        .set('Cookie', `${cookieName}=anything`)
        .send({})
        .expect(403);
    });
  });
});
