import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Connection, Model } from 'mongoose';
import { createHash, randomBytes } from 'crypto';
import { AccountType } from '@repo/types';
import { User, UserDocument } from './user.schema';
import { RefreshToken, RefreshTokenDocument } from './schemas/refresh-token.schema';
import { MESSAGES } from '../../common/messages';
import { runInTransaction } from '../../common/database/transaction.helper';
import type { TokenPair } from './types/token.types';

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

  async issueTokenPair(user: UserDocument): Promise<TokenPair> {
    const access_token = this.jwtService.sign(this.buildPayload(user));
    const rawRefresh = randomBytes(64).toString('hex');

    await this.refreshTokenModel.create({
      userId: user._id,
      tokenHash: this.hash(rawRefresh),
      expiresAt: new Date(Date.now() + this.refreshTtlMs()),
    });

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
    if (!user) {
      throw new UnauthorizedException(MESSAGES.auth.error.invalidRefreshToken);
    }

    return runInTransaction(this.connection, async (session) => {
      await this.refreshTokenModel.updateOne(
        { _id: record._id },
        { revokedAt: new Date() },
        { session },
      );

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
        { session },
      );

      return { access_token, refresh_token: rawRefresh };
    });
  }

  async revoke(rawToken: string): Promise<void> {
    await this.refreshTokenModel.updateOne(
      { tokenHash: this.hash(rawToken), revokedAt: null },
      { revokedAt: new Date() },
    );
  }

  async revokeAllForUser(userId: string, session?: import('mongoose').ClientSession): Promise<void> {
    await this.refreshTokenModel.updateMany(
      { userId, revokedAt: null },
      { revokedAt: new Date() },
      session ? { session } : undefined,
    );
  }
}
