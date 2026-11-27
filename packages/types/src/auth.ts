import type { AccountType, AdminRole, PartnerStatus } from './enums';

/** Gövde akışında (mobil / API istemcisi) dönen token çifti. */
export interface TokenPair {
  access_token: string;
  refresh_token: string;
}

/**
 * Token yanıtı — cookie modunda `refresh_token` gövdede yer almaz
 * (httpOnly cookie'ye yazılır), gövde modunda dolu gelir.
 */
export interface TokenResponse {
  access_token: string;
  refresh_token?: string;
}

/** `GET /auth/me` ve giriş yanıtındaki kullanıcı profili (AuthService.toProfile ile hizalı). */
export interface AuthUserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  country?: string;
  language?: string;
  accountType?: AccountType;
  partnerId?: string;
  /** Yalnız admin hesaplarında dolu. */
  role?: AdminRole;
  /** Kurumsal kullanıcı alanları */
  companyName?: string;
  taxNumber?: string;
  taxOffice?: string;
  companyCountryCode?: string;
  companyCityId?: string;
  companyDistrictId?: string;
}

/** `POST /auth/login` ve `POST /auth/register` yanıtı. */
export interface AuthResult extends TokenResponse {
  user: AuthUserProfile;
}

/** `PATCH /auth/me` ile güncellenebilen profil alanları. */
export type ProfileUpdateInput = Partial<
  Pick<
    AuthUserProfile,
    | 'firstName'
    | 'lastName'
    | 'phone'
    | 'companyName'
    | 'taxNumber'
    | 'taxOffice'
    | 'companyCountryCode'
    | 'companyCityId'
    | 'companyDistrictId'
  >
>;

/** `POST /auth/change-password` gövdesi. */
export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

/** `POST /auth/forgot-password` gövdesi — yanıt, hesabın varlığından bağımsız olarak aynıdır. */
export interface ForgotPasswordInput {
  email: string;
}

/** `POST /auth/reset-password` gövdesi — `token` e-postadaki bağlantıdan gelir. */
export interface ResetPasswordInput {
  token: string;
  password: string;
}

/** Giriş yapmış partnerin kendi profili (`GET /partners/me`, PartnersService.toProfile ile hizalı). */
export interface PartnerSelfProfile {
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
  /** Maskelenmiş döner. */
  apiKey: string;
  webhookUrl?: string;
  /** Maskelenmiş döner. */
  webhookSecret: string;
  status: PartnerStatus;
}

/** `POST /partners/login` yanıtı. */
export interface PartnerLoginResult extends TokenResponse {
  partner: PartnerSelfProfile;
}
