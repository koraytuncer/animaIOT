import axios, { AxiosError, type AxiosInstance, type AxiosResponse } from 'axios';
import {
  API_PREFIX,
  API_TIMEOUT_MS,
  AUTH_ROUTES,
  AUTH_SESSION_HEADER,
  CREDENTIAL_ROUTES,
  LANG_HEADER,
  type ApiResponse,
  type AuthSession,
  type TokenResponse,
} from '@repo/types';

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** true ise mutasyon başarı bildirimi bastırılır (ör. kendi geçiş ekranı olan akışlar). */
    silentSuccess?: boolean;
    /** true ise hata bildirimi bastırılır (çağıran kendi hata durumunu gösterir). */
    silentError?: boolean;
    /** true ise sorgu (GET) hatasında da bildirim gösterilir — varsayılan yalnızca mutasyonlar. */
    toastError?: boolean;
    /** İç kullanım — 401 sonrası tek seferlik retry işareti. */
    _retry?: boolean;
  }
}

const MUTATING_METHODS = ['post', 'put', 'delete', 'patch'];

export type NotifyType = 'success' | 'error';

/**
 * Refresh token'ın nerede yaşadığı:
 * - `cookie`: tarayıcı — httpOnly cookie'de; JS göremez. Access token yalnızca bellekte tutulur.
 * - `body`: native/API istemcisi — istemci saklar (ör. SecureStore) ve gövdede gönderir.
 */
export type SessionTransport =
  | {
      mode: 'cookie';
      /** Oturum türü — backend bu türe özel cookie'yi okur/yazar. */
      session: AuthSession;
      /** Yenilenebilir bir oturum var mı (ör. kalıcı profil mevcut)? Yoksa refresh denenmez. */
      hasSession: () => boolean;
      setAccessToken: (accessToken: string) => void;
    }
  | {
      mode: 'body';
      getRefreshToken: () => string | null | undefined;
      setTokens: (accessToken: string, refreshToken: string) => void;
      /** Kilit alındıktan sonra saklanan token'ı tazelemek için (çok sekmeli/çok süreçli depolar). */
      rehydrate?: () => void | Promise<void>;
    };

export interface CreateHttpClientOptions {
  /** API kök adresi. Varsayılan: aynı origin'de `/api` (web). Native'de tam URL verilir. */
  baseURL?: string;
  timeout?: number;
  getAccessToken: () => string | null | undefined;
  transport: SessionTransport;
  /** Oturumu yerelde tamamen kapatır (store + önbellek). */
  clearSession: () => void;
  /** Oturum yenilenemediğinde çağrılır (login'e yönlendirme). `clearSession`'dan sonra tetiklenir. */
  onUnauthorized?: () => void;
  /** `x-lang` başlığı — backend yanıt mesajlarını buna göre çevirir. */
  getLang: () => string;
  /** Başarı/hata bildirimi (web: sonner, mobil: toast). `key` aynı mesajları tekilleştirmek içindir. */
  notify?: (type: NotifyType, message: string, key?: string) => void;
  /** Mesajsız (500 vb.) hatalarda gösterilecek yedek metin. */
  getFallbackErrorMessage: () => string;
  /** Sunucuya ulaşılamadığında gösterilecek metin; verilmezse yedek metin kullanılır. */
  getNetworkErrorMessage?: () => string;
  /**
   * Refresh isteğini süreçler/sekmeler arasında tekilleştiren kilit (web: Web Locks).
   * Rotasyon + reuse detection varken aynı refresh token'ın iki kez gönderilmesi oturumu düşürür.
   */
  withRefreshLock?: <T>(task: () => Promise<T>) => Promise<T>;
}

/** `refreshSession` ile genişletilmiş axios istemcisi (SSE gibi axios dışı akışlar için). */
export type HttpClient = AxiosInstance & {
  /** Access token'ı yeniler; başarılıysa yeni token'ı, değilse null döner. */
  refreshSession: () => Promise<string | null>;
};

type RefreshOutcome =
  | { status: 'ok'; token: string }
  /** Refresh token geçersiz/iptal — oturum kapatılmalı. */
  | { status: 'invalid' }
  /** Ağ hatası, 429, 5xx — oturum korunur, istek başarısız sayılır. */
  | { status: 'transient' };

function isCredentialRoute(url: string | undefined): boolean {
  return !!url && CREDENTIAL_ROUTES.some((route) => url.includes(route));
}

/**
 * Standart zarfı ({ success, message, data }) açan, 401'de sessiz refresh deneyen ve
 * başarısız olursa oturumu kapatan ortak axios istemcisi.
 *
 * Platformdan bağımsızdır: `window`, depolama, bildirim ve yönlendirme dışarıdan verilir.
 * Web/admin için hazır bağlayıcılar `@repo/http/web`'tedir; mobil kendi bağlayıcılarını verir.
 */
export function createHttpClient({
  baseURL = API_PREFIX,
  timeout = API_TIMEOUT_MS,
  getAccessToken,
  transport,
  clearSession,
  onUnauthorized,
  getLang,
  notify,
  getFallbackErrorMessage,
  getNetworkErrorMessage,
  withRefreshLock = (task) => task(),
}: CreateHttpClientOptions): HttpClient {
  const withCredentials = transport.mode === 'cookie';
  const sessionHeaders: Record<string, string> =
    transport.mode === 'cookie' ? { [AUTH_SESSION_HEADER]: transport.session } : {};

  const client = axios.create({ baseURL, timeout, withCredentials, headers: sessionHeaders });

  // Eşzamanlı 401'lerde tek bir refresh isteği paylaşılır.
  let refreshPromise: Promise<RefreshOutcome> | null = null;

  /** Sonsuz interceptor döngüsünü önlemek için düz axios kullanılır (sarılı istemci değil). */
  async function postRefresh(body: Record<string, string>): Promise<TokenResponse> {
    const { data } = await axios.post<ApiResponse<TokenResponse>>(
      `${baseURL}${AUTH_ROUTES.refresh}`,
      body,
      { timeout, withCredentials, headers: { ...sessionHeaders, [LANG_HEADER]: getLang() } },
    );
    return data.data;
  }

  async function runRefresh(): Promise<RefreshOutcome> {
    if (transport.mode === 'cookie') {
      if (!transport.hasSession()) return { status: 'invalid' };
      const tokens = await postRefresh({});
      transport.setAccessToken(tokens.access_token);
      return { status: 'ok', token: tokens.access_token };
    }

    const tokenBeforeLock = transport.getRefreshToken();
    // Kilidi beklerken başka bir sekme/süreç yenilemiş olabilir — saklanan token'ı tekrar oku.
    await transport.rehydrate?.();
    const current = transport.getRefreshToken();
    if (!current) return { status: 'invalid' };
    if (current !== tokenBeforeLock) {
      const fresh = getAccessToken();
      if (fresh) return { status: 'ok', token: fresh };
    }
    const tokens = await postRefresh({ refresh_token: current });
    if (!tokens.refresh_token) return { status: 'invalid' };
    transport.setTokens(tokens.access_token, tokens.refresh_token);
    return { status: 'ok', token: tokens.access_token };
  }

  function refresh(): Promise<RefreshOutcome> {
    if (refreshPromise) return refreshPromise;

    if (transport.mode === 'body' && !transport.getRefreshToken()) {
      return Promise.resolve({ status: 'invalid' });
    }

    refreshPromise = withRefreshLock(runRefresh)
      .catch((error: unknown): RefreshOutcome => {
        const status = axios.isAxiosError(error) ? error.response?.status : undefined;
        // Yalnızca sunucu "bu refresh token geçersiz" derse oturum düşer.
        return status === 401 || status === 403 ? { status: 'invalid' } : { status: 'transient' };
      })
      .finally(() => {
        refreshPromise = null;
      });

    return refreshPromise;
  }

  function endSession(): void {
    clearSession();
    onUnauthorized?.();
  }

  client.interceptors.request.use(async (config) => {
    let token = getAccessToken();

    // Cookie modunda access token yalnızca bellektedir: sayfa yenilenince kaybolur.
    // Oturum varsa ilk istekten önce sessizce yenilenir (garanti bir 401 turu atılmaz).
    if (
      !token &&
      transport.mode === 'cookie' &&
      transport.hasSession() &&
      !isCredentialRoute(config.url) &&
      !config.url?.includes(AUTH_ROUTES.refresh) &&
      !config.url?.includes(AUTH_ROUTES.logout)
    ) {
      const outcome = await refresh();
      if (outcome.status === 'ok') token = outcome.token;
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config.headers[LANG_HEADER] = getLang();
    return config;
  });

  client.interceptors.response.use(
    (response: AxiosResponse<ApiResponse<unknown>>) => {
      const envelope = response.data;
      const method = response.config.method?.toLowerCase() ?? 'get';

      // Mutasyon başarılıysa API mesajını merkezî olarak göster (silentSuccess isteyenler hariç).
      if (MUTATING_METHODS.includes(method) && envelope?.message && !response.config.silentSuccess) {
        notify?.('success', envelope.message);
      }

      // Zarfı aç: response.data artık doğrudan iç payload.
      (response as AxiosResponse).data = envelope?.data ?? null;
      return response;
    },
    async (error: AxiosError<ApiResponse<unknown>>) => {
      // React Query iptal ettiğinde veya ekran değişince abort — bildirim gösterme.
      if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
        return Promise.reject(error);
      }

      const originalConfig = error.config;
      const url = originalConfig?.url;
      const isRefreshCall = !!url?.includes(AUTH_ROUTES.refresh);
      const isCredentialCall = isCredentialRoute(url);
      const isSessionExpiry = error.response?.status === 401 && !isCredentialCall && !isRefreshCall;

      if (isSessionExpiry) {
        if (originalConfig && !originalConfig._retry) {
          originalConfig._retry = true;
          const outcome = await refresh();
          if (outcome.status === 'ok') {
            originalConfig.headers.Authorization = `Bearer ${outcome.token}`;
            return client(originalConfig);
          }
          if (outcome.status === 'invalid') endSession();
          // transient: oturum korunur; istek aşağıda normal hata olarak sonuçlanır.
        } else {
          // Yenilenmiş token da reddedildi — oturum gerçekten geçersiz.
          endSession();
        }
      }

      // Sorgu (GET) hataları ekranın kendi hata durumunda gösterilir; polling/retry sırasında
      // bildirim yağmuru olmasın diye yalnızca mutasyonlar (ya da toastError isteyenler) bildirir.
      const method = originalConfig?.method?.toLowerCase() ?? 'get';
      const shouldNotify =
        !originalConfig?.silentError &&
        (MUTATING_METHODS.includes(method) || originalConfig?.toastError === true);
      if (shouldNotify) {
        const message = error.response
          ? (error.response.data?.message ?? getFallbackErrorMessage())
          : (getNetworkErrorMessage?.() ?? getFallbackErrorMessage());
        // Aynı mesaj tek bildirimde birleşir.
        notify?.('error', message, `http-error:${message}`);
      }

      return Promise.reject(error);
    },
  );

  async function refreshSession(): Promise<string | null> {
    const outcome = await refresh();
    if (outcome.status === 'invalid' && transport.mode === 'cookie' && transport.hasSession()) {
      endSession();
    }
    return outcome.status === 'ok' ? outcome.token : null;
  }

  return Object.assign(client, { refreshSession });
}
