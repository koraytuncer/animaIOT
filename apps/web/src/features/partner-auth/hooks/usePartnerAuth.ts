import { partnerSession } from '@/core/api/session';

/** Partner oturumuna okuma erişimi ve logout. Oturum, kalıcı profilin varlığıyla tanımlanır. */
export function usePartnerAuth() {
  const partner = partnerSession.useAuthStore((s) => s.profile);
  return { partner, logout: partnerSession.logout, isAuthenticated: partner !== null };
}
