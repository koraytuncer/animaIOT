import { BadRequestException, Logger } from '@nestjs/common';
import { Types } from 'mongoose';
import { createHash } from 'crypto';
import * as bcrypt from 'bcrypt';
import { AccountType } from '@repo/types';
import { PasswordResetService } from './password-reset.service';
import { MailNotConfiguredError, type MailMessage } from '../mail/mail.service';
import { MESSAGES } from '../../common/messages';

type SavedToken = { userId: unknown; tokenHash: string; expiresAt: Date };

const sha256 = (raw: string) => createHash('sha256').update(raw).digest('hex');

/** Gerçek Mongo/SMTP olmadan sıfırlama token akışını doğrular — modeller ve mail mock. */
describe('PasswordResetService', () => {
  const userId = new Types.ObjectId();
  // runInTransaction, startSession'dan dönen oturumu callback'e verir
  const session = {
    withTransaction: async (fn: () => Promise<void>) => fn(),
    endSession: jest.fn(),
  };

  beforeAll(() => {
    // Beklenen uyarı/hata logları test çıktısını kirletmesin
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  afterAll(() => jest.restoreAllMocks());

  const buildUser = (overrides: Record<string, unknown> = {}) => ({
    _id: userId,
    firstName: 'Ayşe',
    email: 'user@example.com',
    accountType: AccountType.Individual,
    isActive: true,
    ...overrides,
  });

  function setup(
    options: {
      user?: ReturnType<typeof buildUser> | null;
      recent?: boolean;
      pending?: boolean;
      claimed?: unknown;
      config?: Record<string, string>;
      mailError?: Error;
    } = {},
  ) {
    const user = options.user === undefined ? buildUser() : options.user;
    const resetTokenModel = {
      exists: jest.fn(),
      deleteMany: jest.fn().mockResolvedValue({}),
      create: jest.fn().mockResolvedValue({}),
      findOneAndUpdate: jest
        .fn()
        .mockResolvedValue(options.claimed === undefined ? { userId } : options.claimed),
      updateMany: jest.fn().mockResolvedValue({}),
    };
    // requestReset: exists → yakın tarihli istek; resetPassword: exists → bekleyen token
    resetTokenModel.exists.mockImplementation((filter: Record<string, unknown>) =>
      Promise.resolve(
        'createdAt' in filter
          ? options.recent
            ? { _id: 'x' }
            : null
          : options.pending === false
            ? null
            : { _id: 'x' },
      ),
    );
    const userModel = {
      findOne: jest.fn().mockResolvedValue(user),
      findById: jest.fn().mockReturnValue({ session: jest.fn().mockResolvedValue(user) }),
      updateOne: jest.fn().mockResolvedValue({}),
    };
    const connection = { startSession: jest.fn().mockResolvedValue(session) };
    const refreshTokenService = { revokeAllForUser: jest.fn().mockResolvedValue(undefined) };
    const mail = {
      send: options.mailError
        ? jest.fn().mockRejectedValue(options.mailError)
        : jest.fn().mockResolvedValue(undefined),
    };
    const i18n = {
      t: jest.fn((key: string, opts?: { args?: Record<string, unknown> }) =>
        opts?.args ? `${key}:${JSON.stringify(opts.args)}` : key,
      ),
    };
    const config = {
      get: jest.fn((key: string) => (options.config ?? {})[key]),
    };

    const service = new PasswordResetService(
      userModel as never,
      resetTokenModel as never,
      connection as never,
      refreshTokenService as never,
      mail as never,
      i18n as never,
      config as never,
    );
    return { service, resetTokenModel, userModel, refreshTokenService, mail, i18n };
  }

  /** `requestReset` maili beklemeden döner; arka plandaki gönderimin bitmesini bekler. */
  const flush = () => new Promise((resolve) => setImmediate(resolve));

  describe('requestReset', () => {
    it('kayıtlı hesap: hash\'li, süreli token saklar ve bağlantıyı mailler', async () => {
      const { service, resetTokenModel, mail } = setup();
      const before = Date.now();

      await service.requestReset('USER@example.com', 'en');
      await flush();

      expect(resetTokenModel.deleteMany).toHaveBeenCalledWith({ userId });
      const saved = (resetTokenModel.create.mock.calls as unknown[][])[0][0] as SavedToken;
      expect(saved.userId).toBe(userId);
      expect(saved.tokenHash).toMatch(/^[0-9a-f]{64}$/);
      // Varsayılan ömür 60 dk
      expect(saved.expiresAt.getTime()).toBeGreaterThanOrEqual(before + 60 * 60_000);
      expect(saved.expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + 60 * 60_000);

      expect(mail.send).toHaveBeenCalledTimes(1);
      const message = (mail.send.mock.calls as unknown[][])[0][0] as MailMessage;
      expect(message.to).toBe('user@example.com');
      const rawToken = /token=([0-9a-f]{64})/.exec(message.text)?.[1];
      expect(rawToken).toBeDefined();
      // Bağlantıdaki ham token'ın hash'i saklanan değerle aynı; ham değer saklanmaz
      expect(sha256(rawToken!)).toBe(saved.tokenHash);
      expect(saved.tokenHash).not.toBe(rawToken);
      expect(message.text).toContain('http://localhost:5173/reset-password?token=');
    });

    it('e-posta küçük harfe çevrilerek aranır', async () => {
      const { service, userModel } = setup();
      await service.requestReset('User@Example.COM');
      expect(userModel.findOne).toHaveBeenCalledWith({ email: 'user@example.com' });
    });

    it.each([
      ['hesap yok', null],
      ['pasif hesap', buildUser({ isActive: false })],
    ])('%s: token üretilmez, mail gönderilmez, hata fırlatılmaz', async (_label, user) => {
      const { service, resetTokenModel, mail } = setup({ user });
      await expect(service.requestReset('nobody@example.com')).resolves.toBeUndefined();
      await flush();
      expect(resetTokenModel.create).not.toHaveBeenCalled();
      expect(mail.send).not.toHaveBeenCalled();
    });

    it('son bir dakikada istek yapılmışsa yeni bağlantı gönderilmez', async () => {
      const { service, resetTokenModel, mail } = setup({ recent: true });
      await service.requestReset('user@example.com');
      await flush();
      expect(resetTokenModel.create).not.toHaveBeenCalled();
      expect(mail.send).not.toHaveBeenCalled();
    });

    it('SMTP yapılandırılmamışsa istek yine başarılı döner', async () => {
      const { service, mail } = setup({ mailError: new MailNotConfiguredError() });
      await expect(service.requestReset('user@example.com')).resolves.toBeUndefined();
      await flush();
      expect(mail.send).toHaveBeenCalled();
    });

    it('SMTP hatası isteği düşürmez', async () => {
      const { service } = setup({ mailError: new Error('ECONNREFUSED') });
      await expect(service.requestReset('user@example.com')).resolves.toBeUndefined();
      await flush();
    });

    it('mail, isteğin dilinde ve kullanıcının adıyla hazırlanır', async () => {
      const { service, i18n } = setup({ config: { PASSWORD_RESET_TOKEN_TTL_MINUTES: '30' } });
      await service.requestReset('user@example.com', 'de');
      await flush();
      expect(i18n.t).toHaveBeenCalledWith('mail.greeting', { lang: 'de', args: { name: 'Ayşe' } });
      expect(i18n.t).toHaveBeenCalledWith('mail.passwordReset.expiry', {
        lang: 'de',
        args: { minutes: 30 },
      });
    });
  });

  describe('buildResetLink', () => {
    it.each([
      [AccountType.Individual, 'https://app.example.com/reset-password?token=abc'],
      [AccountType.Company, 'https://app.example.com/partner/reset-password?token=abc'],
      [AccountType.Admin, 'https://admin.example.com/reset-password?token=abc'],
    ])('%s hesabı doğru panele yönlenir', (accountType, expected) => {
      const { service } = setup({
        config: {
          WEB_APP_URL: 'https://app.example.com/',
          ADMIN_APP_URL: 'https://admin.example.com',
        },
      });
      expect(service.buildResetLink({ accountType }, 'abc')).toBe(expected);
    });

    it('adres tanımlı değilse yerel geliştirme portlarına düşer', () => {
      const { service } = setup();
      expect(service.buildResetLink({ accountType: AccountType.Admin }, 'abc')).toBe(
        'http://localhost:5174/reset-password?token=abc',
      );
    });
  });

  describe('resetPassword', () => {
    it('geçerli token: parolayı yazar, tüm oturumları kapatır, token\'ı tüketir', async () => {
      const { service, resetTokenModel, userModel, refreshTokenService } = setup();

      await service.resetPassword('raw-token', 'new-password-123');

      const [filter, update, opts] = resetTokenModel.findOneAndUpdate.mock.calls[0] as [
        { tokenHash: string; usedAt: null; expiresAt: { $gt: Date } },
        { usedAt: Date },
        unknown,
      ];
      expect(filter.tokenHash).toBe(sha256('raw-token'));
      expect(filter.usedAt).toBeNull();
      expect(filter.expiresAt.$gt).toBeInstanceOf(Date);
      expect(update.usedAt).toBeInstanceOf(Date);
      expect(opts).toEqual({ session });

      const [userFilter, userUpdate] = userModel.updateOne.mock.calls[0] as [
        unknown,
        { passwordHash: string; passwordChangedAt: Date },
      ];
      expect(userFilter).toEqual({ _id: userId });
      expect(await bcrypt.compare('new-password-123', userUpdate.passwordHash)).toBe(true);
      // JWT iat ile karşılaştırılabilsin diye saniyeye yuvarlanır
      expect(userUpdate.passwordChangedAt.getTime() % 1000).toBe(0);

      expect(refreshTokenService.revokeAllForUser).toHaveBeenCalledWith(String(userId), session);
      expect(resetTokenModel.updateMany).toHaveBeenCalledWith(
        { userId, usedAt: null },
        expect.objectContaining({ usedAt: expect.any(Date) }),
        { session },
      );
    });

    it('bilinmeyen / kullanılmış / süresi dolmuş token: 400 invalidResetToken, parola değişmez', async () => {
      const { service, userModel, refreshTokenService } = setup({ pending: false });

      await expect(service.resetPassword('bad', 'new-password-123')).rejects.toThrow(
        new BadRequestException(MESSAGES.auth.error.invalidResetToken),
      );
      expect(userModel.updateOne).not.toHaveBeenCalled();
      expect(refreshTokenService.revokeAllForUser).not.toHaveBeenCalled();
    });

    it('eş zamanlı ikinci kullanım (sahiplenme kaybedildi): reddedilir', async () => {
      const { service, userModel } = setup({ claimed: null });

      await expect(service.resetPassword('raw-token', 'new-password-123')).rejects.toThrow(
        BadRequestException,
      );
      expect(userModel.updateOne).not.toHaveBeenCalled();
    });

    it('hesap pasifleşmişse token geçersiz sayılır', async () => {
      const { service, userModel } = setup({ user: buildUser({ isActive: false }) });

      await expect(service.resetPassword('raw-token', 'new-password-123')).rejects.toThrow(
        BadRequestException,
      );
      expect(userModel.updateOne).not.toHaveBeenCalled();
    });
  });
});
