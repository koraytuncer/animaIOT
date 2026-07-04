import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AccountType, AdminRole } from '@repo/types';
import type { AuthUser } from '../types/auth.types';

interface JwtPayload {
  sub: string;
  email: string;
  accountType?: AccountType;
  partnerId?: string;
  role?: AdminRole;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.get<string>('JWT_SECRET')!,
    });
  }

  validate(payload: JwtPayload): AuthUser {
    return {
      userId: payload.sub,
      email: payload.email,
      accountType: payload.accountType ?? AccountType.Individual,
      partnerId: payload.partnerId,
      role: payload.role,
    };
  }
}
