import type { AccountType, AdminRole } from '@repo/types';

/** JwtStrategy.validate() çıktısı — @Request() req.user için. */
export interface AuthUser {
  userId: string;
  email: string;
  accountType: AccountType;
  /** Yalnız company hesaplarında dolu. */
  partnerId?: string;
  /** Yalnız admin hesaplarında dolu. */
  role?: AdminRole;
}

export interface AuthenticatedRequest {
  user: AuthUser;
}
