import { createHttpClient } from '@repo/http';
import { useAuthStore } from '@/store/authStore';

/**
 * Admin paneli HTTP istemcisi. Token zustand auth store'dan okunur, 401'de sessiz
 * refresh denenir; başarısız olursa oturum temizlenip /login'e yönlendirilir.
 * Ortak davranış paylaşımlı `@repo/http` createHttpClient'tadır (web ile tek kaynak).
 * Admin paneli sabit Türkçe çalışır.
 */
export const http = createHttpClient({
  getToken: () => useAuthStore.getState().token,
  getRefreshToken: () => useAuthStore.getState().refreshToken,
  setTokens: (accessToken, refreshToken) => useAuthStore.getState().setTokens(accessToken, refreshToken),
  clearSession: () => useAuthStore.getState().clear(),
  loginPath: '/login',
  getLang: () => 'tr',
  getFallbackErrorMessage: () => 'Beklenmeyen bir hata oluştu.',
});
