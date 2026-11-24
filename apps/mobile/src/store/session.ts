import { queryClient } from '@/api/queryClient';
import { useAuthStore } from './authStore';
import { useFarmStore } from './farmStore';

/**
 * Oturumu tümüyle sıfırlar: token + profil, aktif çiftlik seçimi ve React Query önbelleği.
 * Önbellek temizlenmezse aynı cihazda giriş yapan ikinci hesap öncekinin çiftlik/hayvan
 * verisini görebilir (farms sorgusu staleTime: Infinity).
 */
export function resetSession(): void {
  useAuthStore.getState().clear();
  useFarmStore.getState().clear();
  queryClient.clear();
}
