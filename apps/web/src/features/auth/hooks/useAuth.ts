import { userSession } from '@/core/api/session';

/**
 * Auth durumuna okuma erişimi ve logout.
 * Oturum, kalıcı profilin varlığıyla tanımlanır; access token bellekte tutulur ve
 * gerektiğinde httpOnly cookie ile sessizce yenilenir.
 */
export function useAuth() {
  const user = userSession.useAuthStore((s) => s.profile);
  return { user, logout: userSession.logout, isAuthenticated: user !== null };
}
