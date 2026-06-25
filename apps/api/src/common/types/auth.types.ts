import type { AccountType } from '@repo/types';

/** JwtStrategy.validate() çıktısı — @Request() req.user için. */
export interface AuthUser {
  userId: string;
  email: string;
  accountType: AccountType;
  /** Yalnız company hesaplarında dolu. */
  firmaId?: string;
}

export interface AuthenticatedRequest {
  user: AuthUser;
}
