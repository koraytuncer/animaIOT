import { createAuthApi, createHttpClient } from '@repo/http';
import { router } from 'expo-router';
import { toast } from 'panelui-native';
import i18n from '@/i18n';
import { useAuthStore } from '@/store/authStore';
import { resetSession } from '@/store/session';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

/** Aynı anahtarla (aynı hata mesajı) gelen bildirimden yalnız sonuncusu ekranda kalır. */
const toastIdByKey = new Map<string, string>();

/**
 * React ağacı dışından bildirim — PanelUI'ın modül seviyesindeki `toast` API'si (hook gerekmez).
 * Toast'lar PanelUIProvider'ın portal'ına çizilir; açık bir BottomSheet'in de üstünde görünür.
 */
function notify(type: 'success' | 'error', message: string, key?: string) {
  if (key) {
    const previous = toastIdByKey.get(key);
    if (previous) toast.hide(previous);
  }
  const id = toast.show({
    variant: type === 'success' ? 'success' : 'destructive',
    label: message,
    placement: 'top',
  });
  if (key) toastIdByKey.set(key, id);
}
if (!API_BASE_URL) {
  throw new Error('EXPO_PUBLIC_API_URL is not defined (check the .env file)');
}

/** API taban adresi (`.../api`) — axios dışı istekler (SSE) için. */
export const apiBaseUrl: string = API_BASE_URL;

/**
 * Merkezi HTTP istemcisi — web/admin ile aynı paylaşımlı çekirdek (`@repo/http`).
 *
 * Mobil "gövde" akışını kullanır: refresh token SecureStore'da saklanır ve gövdede gönderilir
 * (native'de cookie modeli yok; `x-auth-session` başlığı gönderilmez). 401'de sessiz refresh
 * denenir; refresh token geçersizse oturum (önbellek dahil) temizlenip login'e dönülür.
 */
export const http = createHttpClient({
  baseURL: API_BASE_URL,
  getAccessToken: () => useAuthStore.getState().accessToken,
  transport: {
    mode: 'body',
    getRefreshToken: () => useAuthStore.getState().refreshToken,
    setTokens: (accessToken, refreshToken) =>
      useAuthStore.getState().setTokens(accessToken, refreshToken),
  },
  clearSession: resetSession,
  onUnauthorized: () => router.replace('/login'),
  getLang: () => i18n.resolvedLanguage ?? i18n.language,
  notify,
  getFallbackErrorMessage: () => i18n.t('common:status.unexpectedError'),
  getNetworkErrorMessage: () => i18n.t('common:status.networkError'),
});

/** Kimlik doğrulama çağrıları — web/admin ile ortak API sarmalayıcısı. */
export const authApi = createAuthApi(http);
