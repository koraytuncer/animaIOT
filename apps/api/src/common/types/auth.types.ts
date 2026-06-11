/** JwtStrategy.validate() çıktısı — @Request() req.user için. */
export interface AuthUser {
  userId: string;
  email: string;
}

export interface AuthenticatedRequest {
  user: AuthUser;
}
