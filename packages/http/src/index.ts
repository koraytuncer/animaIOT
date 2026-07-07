import axios, { AxiosError, type AxiosResponse } from 'axios';
import { toast } from 'sonner';

/** Backend tüm yanıtları bu zarfla döner. */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** true ise mutasyon başarı toast'ı bastırılır (ör. kendi geçiş ekranı olan akışlar). */
    silentSuccess?: boolean;
    /** İç kullanım — 401 sonrası tek seferlik retry işareti. */
    _retry?: boolean;
  }
}

const MUTATING_METHODS = ['post', 'put', 'delete', 'patch'];

interface TokenPair {
  access_token: string;
  refresh_token: string;
}

export interface CreateHttpClientOptions {
  getToken: () => string | null | undefined;
  getRefreshToken: () => string | null | undefined;
  setTokens: (accessToken: string, refreshToken: string) => void;
  clearSession: () => void;
  loginPath: string;
  /** x-lang header değeri — backend nestjs-i18n buna göre çevirir. */
  getLang: () => string;
  /** Mesajsız (ağ/500) hatalarda gösterilecek yedek metin. */
  getFallbackErrorMessage: () => string;
}

/**
 * Standart zarfı ({ success, message, data }) açan, merkezî toast bildirimi,
 * 401'de sessiz refresh deneyen ve başarısız olursa oturumu temizleyip
 * login'e yönlendiren ortak axios istemcisi. Web (bireysel/partner) ve admin
 * paneli bu factory'nin farklı oturum/dil kaynaklarıyla kurulmuş halleridir.
 */
export function createHttpClient({
  getToken,
  getRefreshToken,
  setTokens,
  clearSession,
  loginPath,
  getLang,
  getFallbackErrorMessage,
}: CreateHttpClientOptions) {
  const client = axios.create({
    baseURL: '/api',
    timeout: 15_000,
  });

  // Eşzamanlı 401'lerde tek bir refresh isteği paylaşılır.
  let refreshPromise: Promise<string | null> | null = null;

  function refreshSession(): Promise<string | null> {
    if (refreshPromise) return refreshPromise;

    const refreshToken = getRefreshToken();
    if (!refreshToken) return Promise.resolve(null);

    // Sonsuz interceptor döngüsünü önlemek için düz axios kullanılır (wrapped client değil).
    refreshPromise = axios
      .post<ApiResponse<TokenPair>>('/api/auth/refresh', { refresh_token: refreshToken })
      .then(({ data }) => {
        setTokens(data.data.access_token, data.data.refresh_token);
        return data.data.access_token;
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });

    return refreshPromise;
  }

  client.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Backend (nestjs-i18n) bu header'a göre yanıt mesajlarını çevirir.
    config.headers['x-lang'] = getLang();
    return config;
  });

  client.interceptors.response.use(
    (response: AxiosResponse<ApiResponse<unknown>>) => {
      const envelope = response.data;
      const method = response.config.method?.toLowerCase() ?? 'get';

      // Mutasyon başarılıysa API mesajını merkezî olarak göster (silentSuccess isteyenler hariç).
      if (MUTATING_METHODS.includes(method) && envelope?.message && !response.config.silentSuccess) {
        toast.success(envelope.message);
      }

      // Zarfı aç: response.data artık doğrudan iç payload.
      (response as AxiosResponse).data = envelope?.data ?? null;
      return response;
    },
    async (error: AxiosError<ApiResponse<unknown>>) => {
      // React Query iptal ettiğinde veya sayfa değişince abort — toast gösterme.
      if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
        return Promise.reject(error);
      }

      const originalConfig = error.config;
      const isRefreshCall = originalConfig?.url?.includes('/auth/refresh');
      const shouldAttemptRefresh =
        error.response?.status === 401 && originalConfig && !originalConfig._retry && !isRefreshCall;

      if (shouldAttemptRefresh && originalConfig) {
        originalConfig._retry = true;
        const newToken = await refreshSession();
        if (newToken) {
          originalConfig.headers.Authorization = `Bearer ${newToken}`;
          return client(originalConfig);
        }
      }

      if (error.response?.status === 401) {
        clearSession();
        if (window.location.pathname !== loginPath) {
          window.location.href = loginPath;
        }
      }

      const message = error.response?.data?.message ?? getFallbackErrorMessage();
      toast.error(message);

      return Promise.reject(error);
    },
  );

  return client;
}

export { createAppQueryClient } from './queryClient';
