import { usePartnerAuthStore } from '@/store/partnerAuthStore';
import { partnerAuthService } from '../services/partnerAuthService';

/** Partner oturumuna okuma erişimi (token, partner) ve logout. */
export function usePartnerAuth() {
  const partner = usePartnerAuthStore((s) => s.partner);
  const token = usePartnerAuthStore((s) => s.token);
  const clear = usePartnerAuthStore((s) => s.clear);

  async function logout() {
    const refreshToken = usePartnerAuthStore.getState().refreshToken;
    if (refreshToken) {
      try {
        await partnerAuthService.logout(refreshToken);
      } catch {
        // best-effort: token zaten yerelde temizlenecek
      }
    }
    clear();
  }

  return { partner, token, logout, isAuthenticated: !!token };
}
