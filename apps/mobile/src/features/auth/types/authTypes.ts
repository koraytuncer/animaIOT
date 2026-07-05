export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  country?: string;
  language?: string;
  accountType?: string;
  /** Kurumsal kullanıcı alanları */
  companyName?: string;
  taxNumber?: string;
  taxOffice?: string;
  companyCountryCode?: string;
  companyCityId?: string;
  companyDistrictId?: string;
}

export interface AuthResult {
  access_token: string;
  refresh_token: string;
  user: AuthUser;
}
