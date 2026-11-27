/**
 * Tarayıcı bağlayıcıları — web ve admin panelleri için. React Native'de import edilmez.
 */
import { toast } from 'sonner';
import type { QueryClient } from '@tanstack/react-query';
import type { AuthSession } from '@repo/types';
import { createAuthStore, type AuthStore } from './authStore';
import { createAuthApi, type AuthApi } from './authApi';
import { createHttpClient, type HttpClient, type NotifyType } from './client';
import { createPersistHydratedHook } from './persistHydrated';

/** sonner ile bildirim; `key` verilirse aynı mesaj tek toast'ta birleşir. */
export function notifyWithToast(type: NotifyType, message: string, key?: string): void {
  if (type === 'success') toast.success(message);
  else toast.error(message, key ? { id: key } : undefined);
}

/**
 * Refresh isteğini sekmeler arasında tekilleştirir (Web Locks API).
 * Rotasyon + reuse detection varken iki sekmenin aynı refresh cookie'siyle eşzamanlı
 * yenilemesi oturumu düşürür; kilit bunu sıraya sokar. API yoksa kilitsiz çalışır.
 */
export function createWebRefreshLock(name: string) {
  return function withRefreshLock<T>(task: () => Promise<T>): Promise<T> {
    if (typeof navigator !== 'undefined' && navigator.locks?.request) {
      return navigator.locks.request(name, task) as Promise<T>;
    }
    return task();
  };
}

export interface CreateWebSessionOptions {
  /** Oturum türü — cookie adı, kilit adı ve `x-auth-session` başlığı bundan türetilir. */
  session: AuthSession;
  /** localStorage anahtarı (yalnızca profil saklanır; token saklanmaz). */
  storageKey: string;
  /** Oturum düştüğünde gidilecek giriş sayfası. */
  loginPath: string;
  queryClient: QueryClient;
  getLang: () => string;
  getFallbackErrorMessage: () => string;
  getNetworkErrorMessage?: () => string;
  /** Oturum kapanırken ek temizlik (ör. aktif çiftlik seçimi). */
  onClear?: () => void;
}

export interface WebSession<TProfile> {
  useAuthStore: AuthStore<TProfile>;
  http: HttpClient;
  authApi: AuthApi;
  /** Oturumu yerelde tamamen kapatır: store + ek temizlik + React Query önbelleği. */
  clearSession: () => void;
  /** Sunucudaki refresh cookie'yi iptal eder ve yerel oturumu kapatır. */
  logout: () => Promise<void>;
  /** Kalıcı profil localStorage'dan yüklendikten sonra true olur (route guard'lar için). */
  usePersistHydrated: () => boolean;
}

/**
 * Bir tarayıcı oturumunun tüm parçalarını tek yerden kurar: auth store, HTTP istemcisi,
 * auth API'si, çıkış ve sekmeler arası eşitleme. Web (bireysel + partner) ve admin
 * aynı fabrikayı farklı `session` değerleriyle çağırır.
 *
 * Güvenlik modeli: refresh token httpOnly cookie'dedir (JS göremez), access token yalnızca
 * bellektedir. localStorage'da sadece profil durur — XSS uzun ömürlü kimlik bilgisi sızdıramaz.
 */
export function createWebSession<TProfile>({
  session,
  storageKey,
  loginPath,
  queryClient,
  getLang,
  getFallbackErrorMessage,
  getNetworkErrorMessage,
  onClear,
}: CreateWebSessionOptions): WebSession<TProfile> {
  const useAuthStore = createAuthStore<TProfile>({ name: storageKey });

  function clearSession(): void {
    useAuthStore.getState().clear();
    onClear?.();
    // Önbellek temizlenmezse aynı sekmede giriş yapan ikinci kullanıcı öncekinin verisini görür.
    queryClient.clear();
  }

  const http = createHttpClient({
    getAccessToken: () => useAuthStore.getState().accessToken,
    transport: {
      mode: 'cookie',
      session,
      hasSession: () => useAuthStore.getState().profile !== null,
      setAccessToken: (accessToken) => useAuthStore.getState().setAccessToken(accessToken),
    },
    clearSession,
    onUnauthorized: () => {
      if (window.location.pathname !== loginPath) {
        window.location.href = loginPath;
      }
    },
    getLang,
    notify: notifyWithToast,
    getFallbackErrorMessage,
    getNetworkErrorMessage,
    withRefreshLock: createWebRefreshLock(`animaiot-refresh:${session}`),
  });

  const authApi = createAuthApi(http);

  async function logout(): Promise<void> {
    try {
      await authApi.logout();
    } catch {
      // best-effort: yerel oturum her durumda temizlenir
    }
    clearSession();
  }

  // Sekmeler arası eşitleme: başka sekmede çıkış yapılınca (profil silinir) bu sekmenin
  // bellekteki access token'ı ve önbelleği de temizlenir; başka sekmede giriş yapılınca
  // profil yüklenir ve ilk istekte cookie ile sessizce token alınır.
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (event.key !== storageKey) return;
      void Promise.resolve(useAuthStore.persist.rehydrate()).then(() => {
        const state = useAuthStore.getState();
        if (state.profile === null && state.accessToken !== null) {
          clearSession();
        }
      });
    });
  }

  return {
    useAuthStore,
    http,
    authApi,
    clearSession,
    logout,
    usePersistHydrated: createPersistHydratedHook(useAuthStore),
  };
}
