export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface AuthResult {
  access_token: string;
  user: AuthUser;
}
