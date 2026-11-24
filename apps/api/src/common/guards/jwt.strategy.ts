import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AccountType, AdminRole, PartnerStatus } from '@repo/types';
import type { AuthUser } from '../types/auth.types';
import { MESSAGES } from '../messages';
import { User, UserDocument } from '../../modules/auth/user.schema';
import { Partner, PartnerDocument } from '../../modules/partners/partner.schema';

interface JwtPayload {
  sub: string;
  email: string;
  accountType?: AccountType;
  partnerId?: string;
  role?: AdminRole;
  /** Token üretim zamanı (saniye) — parola değişiminden önceki token'ları reddetmek için. */
  iat?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Partner.name) private readonly partnerModel: Model<PartnerDocument>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.get<string>('JWT_SECRET')!,
      // Algoritma sabitlenir — "alg" başlığı üzerinden algoritma karıştırma saldırılarına karşı
      algorithms: ['HS256'],
    });
  }

  /**
   * Token imzası geçerli olsa bile her istekte DB'ye karşı doğrular:
   * silinmiş (soft-delete otomatik filtreler) veya pasif kullanıcı reddedilir.
   * AuthUser DB'den taze kurulur — böylece rol/partner/hesap tipi değişimi de yansır.
   * Parola değişiminden önce üretilmiş token'lar ve askıya alınmış partnerlerin
   * kullanıcıları da reddedilir.
   */
  async validate(payload: JwtPayload): Promise<AuthUser> {
    const user = await this.userModel.findById(payload.sub);
    if (!user || user.isActive === false) {
      throw new UnauthorizedException(MESSAGES.auth.error.accountInactive);
    }

    if (
      user.passwordChangedAt &&
      typeof payload.iat === 'number' &&
      payload.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)
    ) {
      throw new UnauthorizedException(MESSAGES.auth.error.invalidRefreshToken);
    }

    const accountType = user.accountType ?? AccountType.Individual;
    if (accountType === AccountType.Company) {
      const partner = user.partnerId
        ? await this.partnerModel.findById(user.partnerId).select('status')
        : null;
      if (!partner || partner.status !== PartnerStatus.Active) {
        throw new UnauthorizedException(MESSAGES.partners.error.suspended);
      }
    }

    return {
      userId: String(user._id),
      email: user.email,
      accountType,
      partnerId: user.partnerId?.toString(),
      role: user.role,
    };
  }
}
