import type { PartnerStatus } from '@repo/types';

export interface PartnerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  taxNumber?: string;
  taxOffice?: string;
  billingAddress?: string;
  contactName?: string;
  country?: string;
  countryCode?: string;
  cityId?: string;
  districtId?: string;
  city?: string;
  website?: string;
  logoUrl?: string;
  apiKey: string;
  webhookUrl?: string;
  webhookSecret: string;
  status: PartnerStatus;
}

export interface PartnerLoginResult {
  access_token: string;
  refresh_token: string;
  partner: PartnerProfile;
}
