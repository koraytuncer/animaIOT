import type { FirmaStatus } from '@repo/types';

export interface FirmaProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  taxNumber?: string;
  taxOffice?: string;
  billingAddress?: string;
  contactName?: string;
  country?: string;
  city?: string;
  website?: string;
  logoUrl?: string;
  apiKey: string;
  webhookUrl?: string;
  webhookSecret: string;
  status: FirmaStatus;
}

export interface FirmaLoginResult {
  access_token: string;
  refresh_token: string;
  firma: FirmaProfile;
}

export interface FirmaRegisterResult {
  status: FirmaStatus;
}
