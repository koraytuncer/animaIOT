import { useAuthStore } from '@/store/authStore';
import { authService } from '../services/authService';

/**
 * Auth durumuna okuma erişimi (token, user) ve logout.
 * Giriş/kayıt mutasyonları için useLogin / useRegister kullanın.
 */
export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const clear = useAuthStore((s) => s.clear);

  async function logout() {
    const refreshToken = useAuthStore.getState().refreshToken;
    if (refreshToken) {
      try {
        await authService.logout(refreshToken);
      } catch {
        // best-effort: token zaten yerelde temizlenecek
      }
    }
    clear();
  }

  return { user, token, logout, isAuthenticated: !!token, hasHydrated };
}
