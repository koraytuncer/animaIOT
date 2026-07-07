import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AccountType, AdminRole } from '@repo/types';
import type { AuthUser } from '../types/auth.types';
import { MESSAGES } from '../messages';
import { User, UserDocument } from '../../modules/auth/user.schema';

interface JwtPayload {
  sub: string;
  email: string;
  accountType?: AccountType;
  partnerId?: string;
  role?: AdminRole;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.get<string>('JWT_SECRET')!,
    });
  }

  /**
   * Token imzası geçerli olsa bile her istekte DB'ye karşı doğrular:
   * silinmiş (soft-delete otomatik filtreler) veya pasif kullanıcı reddedilir.
   * AuthUser DB'den taze kurulur — böylece rol/partner/hesap tipi değişimi de yansır.
   */
  async validate(payload: JwtPayload): Promise<AuthUser> {
    const user = await this.userModel.findById(payload.sub);
    if (!user || user.isActive === false) {
      throw new UnauthorizedException(MESSAGES.auth.error.accountInactive);
    }

    return {
      userId: String(user._id),
      email: user.email,
      accountType: user.accountType ?? AccountType.Individual,
      partnerId: user.partnerId?.toString(),
      role: user.role,
    };
  }
}
