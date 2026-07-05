import axios, { AxiosError, type AxiosResponse } from 'axios';
import i18n from '@/i18n';
import type { ApiResponse } from '@/types/apiTypes';

const MUTATING_METHODS = ['post', 'put', 'delete', 'patch'];
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** true ise mutasyon başarı bildirimi bastırılır (ör. kendi geçiş ekranı olan akışlar). */
    silentSuccess?: boolean;
  }
}

interface TokenPair {
  access_token: string;
  refresh_token: string;
}

interface CreateHttpClientOptions {
  getToken: () => string | null | undefined;
  getRefreshToken: () => string | null | undefined;
  setTokens: (accessToken: string, refreshToken: string) => void;
  clearSession: () => void;
  /** 401 sonrası refresh de başarısız olursa çağrılır (RN'de router.replace ile login'e dönülür). */
  onUnauthorized: () => void;
  /** Mutasyon başarı/hata bildirimleri (RN'de toast kütüphanesi bu callback üzerinden bağlanır). */
  onNotify?: (type: 'success' | 'error', message: string) => void;
}

/**
 * Standart zarfı ({ success, message, data }) açan, 401'de sessiz refresh
 * deneyen ortak axios istemcisi. Web'deki createHttpClient.ts'in RN portu —
 * window.location yerine onUnauthorized callback'i kullanılır.
 */
export function createHttpClient({
  getToken,
  getRefreshToken,
  setTokens,
  clearSession,
  onUnauthorized,
  onNotify,
}: CreateHttpClientOptions) {
  if (!API_BASE_URL) {
    throw new Error('EXPO_PUBLIC_API_URL tanımlı değil (.env dosyasını kontrol edin)');
  }

  const client = axios.create({
    baseURL: API_BASE_URL,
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
      .post<ApiResponse<TokenPair>>(`${API_BASE_URL}/auth/refresh`, { refresh_token: refreshToken })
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
    config.headers['x-lang'] = i18n.resolvedLanguage ?? i18n.language;
    return config;
  });

  client.interceptors.response.use(
    (response: AxiosResponse<ApiResponse<unknown>>) => {
      const envelope = response.data;
      const method = response.config.method?.toLowerCase() ?? 'get';

      if (MUTATING_METHODS.includes(method) && envelope?.message && !response.config.silentSuccess) {
        onNotify?.('success', envelope.message);
      }

      // Zarfı aç: response.data artık doğrudan iç payload.
      (response as AxiosResponse).data = envelope?.data ?? null;
      return response;
    },
    async (error: AxiosError<ApiResponse<unknown>>) => {
      if (axios.isCancel(error)) {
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
        onUnauthorized();
      }

      const message = error.response?.data?.message ?? i18n.t('common:status.unexpectedError');
      onNotify?.('error', message);

      return Promise.reject(error);
    },
  );

  return client;
}
