import { useAuthStore } from '@/store/authStore';
import { createHttpClient } from './createHttpClient';

/**
 * Merkezi HTTP istemcisi. Token zustand auth store'dan okunur, 401'de
 * sessiz refresh denenir; başarısız olursa oturum temizlenip /login'e
 * yönlendirilir. Ortak davranış `createHttpClient`'tadır.
 */
export const http = createHttpClient({
  getToken: () => useAuthStore.getState().token,
  getRefreshToken: () => useAuthStore.getState().refreshToken,
  setTokens: (accessToken, refreshToken) => useAuthStore.getState().setTokens(accessToken, refreshToken),
  clearSession: () => useAuthStore.getState().clear(),
  loginPath: '/login',
});
