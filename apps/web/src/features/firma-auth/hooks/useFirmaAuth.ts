import { useFirmaAuthStore } from '@/store/firmaAuthStore';
import { firmaAuthService } from '../services/firmaAuthService';

/** Firma oturumuna okuma erişimi (token, firma) ve logout. */
export function useFirmaAuth() {
  const firma = useFirmaAuthStore((s) => s.firma);
  const token = useFirmaAuthStore((s) => s.token);
  const clear = useFirmaAuthStore((s) => s.clear);

  async function logout() {
    const refreshToken = useFirmaAuthStore.getState().refreshToken;
    if (refreshToken) {
      try {
        await firmaAuthService.logout(refreshToken);
      } catch {
        // best-effort: token zaten yerelde temizlenecek
      }
    }
    clear();
  }

  return { firma, token, logout, isAuthenticated: !!token };
}
