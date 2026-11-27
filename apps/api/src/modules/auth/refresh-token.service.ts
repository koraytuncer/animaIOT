import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ClientSession, Connection, Model, Types } from 'mongoose';
import { createHash, randomBytes } from 'crypto';
import { AccountType, PartnerStatus } from '@repo/types';
import { User, UserDocument } from './user.schema';
import { RefreshToken, RefreshTokenDocument } from './schemas/refresh-token.schema';
import { Partner, PartnerDocument } from '../partners/partner.schema';
import { MESSAGES } from '../../common/messages';
import { runInTransaction } from '../../common/database/transaction.helper';
import type { TokenPair } from './types/token.types';

/**
 * Şemalardaki `@Prop({ type: Types.ObjectId })` alanları Mixed olarak kurulur; string id ile yapılan
 * filtreler ObjectId olarak saklanan değerle eşleşmez. Bu yüzden id'ler sorgudan önce açıkça çevrilir.
 */
function toObjectId(id: string): Types.ObjectId | string {
  return Types.ObjectId.isValid(id) ? new Types.ObjectId(id) : id;
}

export type { TokenPair } from './types/token.types';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Refresh token issuance/rotation/revocation — hem bireysel/admin girişi (AuthService)
 * hem partner girişi (PartnersService) aynı User koleksiyonunu kullandığı için paylaşılır.
 */
@Injectable()
export class RefreshTokenService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(RefreshToken.name)
    private refreshTokenModel: Model<RefreshTokenDocument>,
    @InjectModel(Partner.name) private partnerModel: Model<PartnerDocument>,
    @InjectConnection() private connection: Connection,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  private hash(raw: string): string {
    return createHash('sha256').update(raw).digest('hex');
  }

  private buildPayload(user: UserDocument) {
    return {
      sub: user._id.toString(),
      email: user.email,
      accountType: user.accountType ?? AccountType.Individual,
      partnerId: user.partnerId?.toString(),
      role: user.role,
    };
  }

  private refreshTtlMs(): number {
    const days = Number(this.configService.get('JWT_REFRESH_EXPIRES_DAYS', '30'));
    return days * DAY_MS;
  }

  async issueTokenPair(user: UserDocument, session?: ClientSession): Promise<TokenPair> {
    const access_token = this.jwtService.sign(this.buildPayload(user));
    const rawRefresh = randomBytes(64).toString('hex');

    await this.refreshTokenModel.create(
      [
        {
          userId: user._id,
          tokenHash: this.hash(rawRefresh),
          expiresAt: new Date(Date.now() + this.refreshTtlMs()),
        },
      ],
      session ? { session } : undefined,
    );

    return { access_token, refresh_token: rawRefresh };
  }

  async rotate(rawToken: string): Promise<TokenPair> {
    const tokenHash = this.hash(rawToken);
    const record = await this.refreshTokenModel.findOne({ tokenHash });

    if (!record || record.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException(MESSAGES.auth.error.invalidRefreshToken);
    }

    if (record.revokedAt) {
      // Token daha once kullanilmis/iptal edilmis ama tekrar geliyor — calinti supheli.
      await this.revokeAllForUser(record.userId.toString());
      throw new UnauthorizedException(MESSAGES.auth.error.refreshTokenReused);
    }

    const user = await this.userModel.findById(record.userId);
    if (!user || user.isActive === false) {
      throw new UnauthorizedException(MESSAGES.auth.error.invalidRefreshToken);
    }
    await this.assertPartnerActive(user);

    const pair = await runInTransaction(this.connection, async (session) => {
      // Atomik sahiplenme: token yalnizca hala iptal edilmemisse bu istek tarafindan
      // tuketilir. Ayni token'la es zamanli gelen ikinci istek burada null alir
      // (yaris kaybeden transaction yeniden denendiginde revokedAt artik dolu).
      const claimed = await this.refreshTokenModel.findOneAndUpdate(
        { _id: record._id, revokedAt: null },
        { revokedAt: new Date() },
        { session },
      );
      if (!claimed) return null;

      return this.issueTokenPair(user, session);
    });

    if (!pair) {
      // Okuma ile sahiplenme arasinda baska bir istek ayni token'i kullandi — reuse.
      await this.revokeAllForUser(record.userId.toString());
      throw new UnauthorizedException(MESSAGES.auth.error.refreshTokenReused);
    }
    return pair;
  }

  /**
   * Tek bir refresh token'i iptal eder. `userId` verilirse token yalnizca o
   * kullaniciya aitse iptal edilir (logout baskasinin oturumunu kapatamaz).
   */
  async revoke(rawToken: string, userId?: string): Promise<void> {
    await this.refreshTokenModel.updateOne(
      {
        tokenHash: this.hash(rawToken),
        revokedAt: null,
        ...(userId ? { userId: toObjectId(userId) } : {}),
      },
      { revokedAt: new Date() },
    );
  }

  async revokeAllForUser(userId: string, session?: ClientSession): Promise<void> {
    await this.refreshTokenModel.updateMany(
      { userId: toObjectId(userId), revokedAt: null },
      { revokedAt: new Date() },
      session ? { session } : undefined,
    );
  }

  /** Bir partnere bagli tum kullanicilarin oturumlarini kapatir (askiya alma). */
  async revokeAllForPartner(partnerId: string, session?: ClientSession): Promise<void> {
    const users = await this.userModel
      .find({ partnerId: toObjectId(partnerId), accountType: AccountType.Company })
      .select('_id')
      .session(session ?? null);
    if (users.length === 0) return;
    await this.refreshTokenModel.updateMany(
      { userId: { $in: users.map((u) => u._id) }, revokedAt: null },
      { revokedAt: new Date() },
      session ? { session } : undefined,
    );
  }

  /** Company hesaplarinda partner aktif degilse yenileme reddedilir. */
  private async assertPartnerActive(user: UserDocument): Promise<void> {
    if ((user.accountType ?? AccountType.Individual) !== AccountType.Company) return;
    const partner = user.partnerId
      ? await this.partnerModel.findById(user.partnerId).select('status')
      : null;
    if (!partner || partner.status !== PartnerStatus.Active) {
      throw new UnauthorizedException(MESSAGES.partners.error.suspended);
    }
  }
}
