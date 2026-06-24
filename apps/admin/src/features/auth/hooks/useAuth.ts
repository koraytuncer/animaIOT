import { useAuthStore } from '@/store/authStore';

/**
 * Auth durumuna okuma erişimi (token, user) ve logout.
 * Giriş mutasyonu için useLogin kullanın.
 */
export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.clear);
  return { user, token, logout, isAuthenticated: !!token };
}
