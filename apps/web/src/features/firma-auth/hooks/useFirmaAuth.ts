import { useFirmaAuthStore } from '@/store/firmaAuthStore';

/** Firma oturumuna okuma erişimi (token, firma) ve logout. */
export function useFirmaAuth() {
  const firma = useFirmaAuthStore((s) => s.firma);
  const token = useFirmaAuthStore((s) => s.token);
  const logout = useFirmaAuthStore((s) => s.clear);
  return { firma, token, logout, isAuthenticated: !!token };
}
