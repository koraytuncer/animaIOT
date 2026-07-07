import { createHttpClient } from '@repo/http';
import i18n from '@/core/i18n';
import { usePartnerAuthStore } from '@/store/partnerAuthStore';

/**
 * Partner alanı için ayrı HTTP istemcisi.
 *
 * Bireysel kullanıcının `http`'sinden bağımsızdır: token'ı partnerAuthStore'dan
 * okur, 401'de sessiz refresh dener, başarısız olursa partner oturumunu
 * temizleyip /partner/login'e yönlendirir. Ortak davranış paylaşımlı `@repo/http`'tedir.
 */
export const partnerHttp = createHttpClient({
  getToken: () => usePartnerAuthStore.getState().token,
  getRefreshToken: () => usePartnerAuthStore.getState().refreshToken,
  setTokens: (accessToken, refreshToken) =>
    usePartnerAuthStore.getState().setTokens(accessToken, refreshToken),
  clearSession: () => usePartnerAuthStore.getState().clear(),
  loginPath: '/partner/login',
  getLang: () => i18n.resolvedLanguage ?? i18n.language,
  getFallbackErrorMessage: () => i18n.t('common:status.unexpectedError'),
});
