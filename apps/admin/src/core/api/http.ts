import axios, { AxiosError, type AxiosResponse } from 'axios';
import { toast } from 'sonner';
import type { ApiResponse } from '@/core/types/apiTypes';
import { useAuthStore } from '@/store/authStore';

/**
 * Merkezi HTTP istemcisi.
 *
 * - Standart zarfı ({ success, message, data }) açar; servisler doğrudan `data`'yı alır.
 * - Toast bildirimleri burada merkezîdir: hiçbir sayfa string toast yazmaz.
 *   Mutasyonların (POST/PUT/DELETE/PATCH) başarı mesajı ve tüm hata mesajları
 *   doğrudan API'den gelir.
 * - Token zustand auth store'dan okunur. 401'de sessiz refresh denenir;
 *   başarısız olursa oturum temizlenip /login'e yönlendirilir.
 */
export const http = axios.create({
  baseURL: '/api',
  timeout: 15_000,
});

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Admin paneli sabit Türkçe çalışır.
  config.headers['x-lang'] = 'tr';
  return config;
});

const MUTATING_METHODS = ['post', 'put', 'delete', 'patch'];

interface TokenPair {
  access_token: string;
  refresh_token: string;
}

// Eşzamanlı 401'lerde tek bir refresh isteği paylaşılır.
let refreshPromise: Promise<string | null> | null = null;

function refreshSession(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  const refreshToken = useAuthStore.getState().refreshToken;
  if (!refreshToken) return Promise.resolve(null);

  // Sonsuz interceptor döngüsünü önlemek için düz axios kullanılır (wrapped http değil).
  refreshPromise = axios
    .post<ApiResponse<TokenPair>>('/api/auth/refresh', { refresh_token: refreshToken })
    .then(({ data }) => {
      useAuthStore.getState().setTokens(data.data.access_token, data.data.refresh_token);
      return data.data.access_token;
    })
    .catch(() => null)
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

http.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<unknown>>) => {
    const envelope = response.data;
    const method = response.config.method?.toLowerCase() ?? 'get';

    // Mutasyon başarılıysa API mesajını merkezî olarak göster.
    if (
      MUTATING_METHODS.includes(method) &&
      envelope?.message &&
      !response.config.skipSuccessToast
    ) {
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
        return http(originalConfig);
      }
    }

    if (error.response?.status === 401) {
      useAuthStore.getState().clear();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    const message = error.response?.data?.message ?? 'Beklenmeyen bir hata oluştu.';
    toast.error(message);

    return Promise.reject(error);
  },
);
