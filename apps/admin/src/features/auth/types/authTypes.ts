import type { AccountType } from '@repo/types';

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  country?: string;
  language?: string;
  accountType?: AccountType;
}

export interface AuthResult {
  access_token: string;
  user: AuthUser;
}
