import { adminSession } from '@/core/api/session';

/**
 * Auth durumuna okuma erişimi ve logout.
 * Oturum, kalıcı profilin varlığıyla tanımlanır; access token bellekte tutulur ve
 * gerektiğinde httpOnly cookie ile sessizce yenilenir.
 */
export function useAuth() {
  const user = adminSession.useAuthStore((s) => s.profile);
  return { user, logout: adminSession.logout, isAuthenticated: user !== null };
}
