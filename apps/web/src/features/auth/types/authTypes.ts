export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  country?: string;
  language?: string;
}

export interface AuthResult {
  access_token: string;
  refresh_token: string;
  user: AuthUser;
}
