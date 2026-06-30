import type { AccountType, AdminRole } from '@repo/types';

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  country?: string;
  language?: string;
  accountType?: AccountType;
  role?: AdminRole;
}

export interface AuthResult {
  access_token: string;
  refresh_token: string;
  user: AuthUser;
}
