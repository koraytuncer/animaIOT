import { router } from 'expo-router';
import { notify } from '@/components/ui/toast';
import { useAuthStore } from '@/store/authStore';
import { createHttpClient } from './createHttpClient';

/**
 * Merkezi HTTP istemcisi. Token zustand auth store'dan okunur, 401'de
 * sessiz refresh denenir; başarısız olursa oturum temizlenip login'e
 * yönlendirilir. Ortak davranış createHttpClient.ts'tedir.
 */
export const http = createHttpClient({
  getToken: () => useAuthStore.getState().token,
  getRefreshToken: () => useAuthStore.getState().refreshToken,
  setTokens: (accessToken, refreshToken) => useAuthStore.getState().setTokens(accessToken, refreshToken),
  clearSession: () => useAuthStore.getState().clear(),
  onUnauthorized: () => router.replace('/login'),
  onNotify: notify,
});
