import { createHttpClient } from '@repo/http';
import i18n from '@/core/i18n';
import { useAuthStore } from '@/store/authStore';

/**
 * Bireysel kullanıcı HTTP istemcisi. Token zustand auth store'dan okunur, 401'de
 * sessiz refresh denenir; başarısız olursa oturum temizlenip /login'e yönlendirilir.
 * Ortak davranış paylaşımlı `@repo/http` createHttpClient'tadır (admin ile tek kaynak).
 */
export const http = createHttpClient({
  getToken: () => useAuthStore.getState().token,
  getRefreshToken: () => useAuthStore.getState().refreshToken,
  setTokens: (accessToken, refreshToken) => useAuthStore.getState().setTokens(accessToken, refreshToken),
  clearSession: () => useAuthStore.getState().clear(),
  loginPath: '/login',
  getLang: () => i18n.resolvedLanguage ?? i18n.language,
  getFallbackErrorMessage: () => i18n.t('common:status.unexpectedError'),
});
