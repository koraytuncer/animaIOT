import { useAuthHydrated, useAuthStore } from '@/store/authStore';
import { resetSession } from '@/store/session';
import { authService } from '../services/authService';

/**
 * Auth durumuna okuma erişimi ve logout.
 * Giriş/kayıt mutasyonları için useLogin / useRegister kullanın.
 */
export function useAuth() {
  const user = useAuthStore((s) => s.profile);
  const token = useAuthStore((s) => s.accessToken);
  const hasHydrated = useAuthHydrated();

  async function logout() {
    const refreshToken = useAuthStore.getState().refreshToken;
    if (refreshToken) {
      try {
        await authService.logout(refreshToken);
      } catch {
        // best-effort: sunucuya ulaşılamasa da yerel oturum temizlenir
      }
    }
    // Token + aktif çiftlik + sorgu önbelleği birlikte sıfırlanır (hesaplar arası veri sızmasın).
    resetSession();
  }

  return { user, token, logout, isAuthenticated: !!token, hasHydrated };
}
