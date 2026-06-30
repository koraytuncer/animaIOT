import { useFirmaAuthStore } from '@/store/firmaAuthStore';
import { createHttpClient } from './createHttpClient';

/**
 * Firma alanı için ayrı HTTP istemcisi.
 *
 * Bireysel kullanıcının `http`'sinden bağımsızdır: token'ı firmaAuthStore'dan
 * okur, 401'de firma oturumunu temizleyip /firma/login'e yönlendirir.
 * Zarf açma ve toast davranışı `http` ile aynıdır (`createHttpClient`).
 */
export const firmaHttp = createHttpClient({
  getToken: () => useFirmaAuthStore.getState().token,
  clearSession: () => useFirmaAuthStore.getState().clear(),
  loginPath: '/firma/login',
});
