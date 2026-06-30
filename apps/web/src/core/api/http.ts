import { useAuthStore } from '@/store/authStore';
import { createHttpClient } from './createHttpClient';

/**
 * Merkezi HTTP istemcisi. Token zustand auth store'dan okunur, 401'de
 * oturum temizlenip /login'e yönlendirilir. Ortak davranış `createHttpClient`'tadır.
 */
export const http = createHttpClient({
  getToken: () => useAuthStore.getState().token,
  clearSession: () => useAuthStore.getState().clear(),
  loginPath: '/login',
});
