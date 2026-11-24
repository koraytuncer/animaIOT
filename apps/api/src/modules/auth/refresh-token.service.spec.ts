import { UnauthorizedException } from '@nestjs/common';
import { Types } from 'mongoose';
import { AccountType, PartnerStatus } from '@repo/types';
import { RefreshTokenService } from './refresh-token.service';
import { MESSAGES } from '../../common/messages';

/** Gerçek Mongo olmadan rotation/reuse mantığını doğrular — tüm modeller mock. */
describe('RefreshTokenService', () => {
  const userId = new Types.ObjectId();
  const recordId = new Types.ObjectId();
  const session = { id: 'session' };

  const buildUser = (overrides: Record<string, unknown> = {}) => ({
    _id: userId,
    email: 'user@example.com',
    accountType: AccountType.Individual,
    isActive: true,
    ...overrides,
  });

  const buildRecord = (overrides: Record<string, unknown> = {}) => ({
    _id: recordId,
    userId,
    expiresAt: new Date(Date.now() + 60_000),
    revokedAt: undefined,
    ...overrides,
  });

  function setup(options: {
    record?: ReturnType<typeof buildRecord> | null;
    user?: ReturnType<typeof buildUser> | null;
    claimed?: unknown;
    partnerStatus?: PartnerStatus;
  }) {
    const refreshTokenModel = {
      findOne: jest.fn().mockResolvedValue(options.record === undefined ? buildRecord() : options.record),
      findOneAndUpdate: jest
        .fn()
        .mockResolvedValue(options.claimed === undefined ? buildRecord() : options.claimed),
      create: jest.fn().mockResolvedValue([{}]),
      updateOne: jest.fn().mockResolvedValue({}),
      updateMany: jest.fn().mockResolvedValue({}),
    };
    const userModel = {
      findById: jest.fn().mockResolvedValue(options.user === undefined ? buildUser() : options.user),
    };
    const partnerModel = {
      findById: jest.fn().mockReturnValue({
        select: jest.fn().mockResolvedValue(
          options.partnerStatus ? { status: options.partnerStatus } : null,
        ),
      }),
    };
    const connection = {
      startSession: jest.fn().mockResolvedValue({
        withTransaction: async (fn: () => Promise<void>) => fn(),
        endSession: jest.fn(),
      }),
    };
    const jwtService = { sign: jest.fn().mockReturnValue('access-token') };
    const configService = { get: jest.fn().mockReturnValue('30') };

    // runInTransaction gerçek session nesnesini fn'e verir; testte sabit bir nesne kullanılır
    connection.startSession.mockResolvedValue({
      withTransaction: async (fn: (s: unknown) => Promise<void>) => fn(session),
      endSession: jest.fn(),
    });

    const service = new RefreshTokenService(
      userModel as never,
      refreshTokenModel as never,
      partnerModel as never,
      connection as never,
      jwtService as never,
      configService as never,
    );
    return { service, refreshTokenModel, userModel, partnerModel, jwtService };
  }

  it('geçerli token: atomik sahiplenir ve yeni çift üretir', async () => {
    const { service, refreshTokenModel } = setup({});

    const pair = await service.rotate('raw-token');

    expect(pair.access_token).toBe('access-token');
    expect(pair.refresh_token).toMatch(/^[0-9a-f]{128}$/);
    // Sahiplenme koşulu: token hâlâ iptal edilmemiş olmalı
    const [filter, update] = refreshTokenModel.findOneAndUpdate.mock.calls[0];
    expect(filter).toEqual({ _id: recordId, revokedAt: null });
    expect(update.revokedAt).toBeInstanceOf(Date);
    expect(refreshTokenModel.create).toHaveBeenCalledTimes(1);
    // Ham token saklanmaz — yalnızca hash
    const [[created]] = refreshTokenModel.create.mock.calls[0];
    expect(created.tokenHash).not.toBe(pair.refresh_token);
    expect(created.tokenHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('daha önce iptal edilmiş token: tüm oturumları kapatır ve reuse hatası verir', async () => {
    const { service, refreshTokenModel } = setup({
      record: buildRecord({ revokedAt: new Date() }),
    });

    await expect(service.rotate('raw-token')).rejects.toThrow(
      new UnauthorizedException(MESSAGES.auth.error.refreshTokenReused),
    );
    expect(refreshTokenModel.updateMany).toHaveBeenCalledWith(
      { userId: String(userId), revokedAt: null },
      expect.objectContaining({ revokedAt: expect.any(Date) }),
      undefined,
    );
    expect(refreshTokenModel.create).not.toHaveBeenCalled();
  });

  it('eş zamanlı kullanım (sahiplenme yarışı kaybedildi): reuse sayılır, yeni token üretilmez', async () => {
    const { service, refreshTokenModel } = setup({ claimed: null });

    await expect(service.rotate('raw-token')).rejects.toThrow(
      new UnauthorizedException(MESSAGES.auth.error.refreshTokenReused),
    );
    expect(refreshTokenModel.create).not.toHaveBeenCalled();
    expect(refreshTokenModel.updateMany).toHaveBeenCalledTimes(1);
  });

  it('süresi dolmuş veya bilinmeyen token reddedilir', async () => {
    const expired = setup({ record: buildRecord({ expiresAt: new Date(Date.now() - 1000) }) });
    await expect(expired.service.rotate('raw-token')).rejects.toThrow(
      new UnauthorizedException(MESSAGES.auth.error.invalidRefreshToken),
    );

    const unknown = setup({ record: null });
    await expect(unknown.service.rotate('raw-token')).rejects.toThrow(
      new UnauthorizedException(MESSAGES.auth.error.invalidRefreshToken),
    );
    expect(unknown.refreshTokenModel.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it('pasif kullanıcı yenileyemez', async () => {
    const { service, refreshTokenModel } = setup({ user: buildUser({ isActive: false }) });

    await expect(service.rotate('raw-token')).rejects.toThrow(
      new UnauthorizedException(MESSAGES.auth.error.invalidRefreshToken),
    );
    expect(refreshTokenModel.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it('askıya alınmış partnerin kullanıcısı yenileyemez', async () => {
    const { service, refreshTokenModel } = setup({
      user: buildUser({ accountType: AccountType.Company, partnerId: new Types.ObjectId() }),
      partnerStatus: PartnerStatus.Suspended,
    });

    await expect(service.rotate('raw-token')).rejects.toThrow(
      new UnauthorizedException(MESSAGES.partners.error.suspended),
    );
    expect(refreshTokenModel.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it('aktif partnerin kullanıcısı yenileyebilir', async () => {
    const { service } = setup({
      user: buildUser({ accountType: AccountType.Company, partnerId: new Types.ObjectId() }),
      partnerStatus: PartnerStatus.Active,
    });

    await expect(service.rotate('raw-token')).resolves.toEqual(
      expect.objectContaining({ access_token: 'access-token' }),
    );
  });

  it('logout yalnızca çağıran kullanıcıya ait token\'ı iptal eder', async () => {
    const { service, refreshTokenModel } = setup({});

    await service.revoke('raw-token', 'user-1');

    const [filter] = refreshTokenModel.updateOne.mock.calls[0];
    expect(filter).toEqual(
      expect.objectContaining({ userId: 'user-1', revokedAt: null }),
    );
  });
});
