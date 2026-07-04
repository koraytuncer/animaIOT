import { usePartnerAuthStore } from '@/store/partnerAuthStore';
import { createHttpClient } from './createHttpClient';

/**
 * Partner alanı için ayrı HTTP istemcisi.
 *
 * Bireysel kullanıcının `http`'sinden bağımsızdır: token'ı partnerAuthStore'dan
 * okur, 401'de sessiz refresh dener, başarısız olursa partner oturumunu
 * temizleyip /partner/login'e yönlendirir. Zarf açma ve toast davranışı `http`
 * ile aynıdır (`createHttpClient`).
 */
export const partnerHttp = createHttpClient({
  getToken: () => usePartnerAuthStore.getState().token,
  getRefreshToken: () => usePartnerAuthStore.getState().refreshToken,
  setTokens: (accessToken, refreshToken) =>
    usePartnerAuthStore.getState().setTokens(accessToken, refreshToken),
  clearSession: () => usePartnerAuthStore.getState().clear(),
  loginPath: '/partner/login',
});
