import axios, { AxiosError, type AxiosResponse } from 'axios';
import { toast } from 'sonner';
import i18n from '@/core/i18n';
import type { ApiResponse } from '@/core/types/apiTypes';
import { useAuthStore } from '@/store/authStore';

/**
 * Merkezi HTTP istemcisi.
 *
 * - Standart zarfı ({ success, message, data }) açar; servisler doğrudan `data`'yı alır
 *   (yani uygulamada hiçbir yerde `response.data.data` yok).
 * - Toast bildirimleri burada merkezîdir: hiçbir sayfa string toast yazmaz.
 *   Mutasyonların (POST/PUT/DELETE/PATCH) başarı mesajı ve tüm hata mesajları
 *   doğrudan API'den gelir.
 * - Token zustand auth store'dan okunur.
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
  // Backend (nestjs-i18n) bu header'a göre yanıt mesajlarını çevirir.
  config.headers['x-lang'] = i18n.resolvedLanguage ?? i18n.language;
  return config;
});

const MUTATING_METHODS = ['post', 'put', 'delete', 'patch'];

http.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<unknown>>) => {
    const envelope = response.data;
    const method = response.config.method?.toLowerCase() ?? 'get';

    // Mutasyon başarılıysa API mesajını merkezî olarak göster.
    if (MUTATING_METHODS.includes(method) && envelope?.message) {
      toast.success(envelope.message);
    }

    // Zarfı aç: response.data artık doğrudan iç payload.
    (response as AxiosResponse).data = envelope?.data ?? null;
    return response;
  },
  (error: AxiosError<ApiResponse<unknown>>) => {
    // React Query iptal ettiğinde veya sayfa değişince abort — toast gösterme.
    if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      useAuthStore.getState().clear();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    const message =
      error.response?.data?.message ?? i18n.t('common:status.unexpectedError');
    toast.error(message);

    return Promise.reject(error);
  },
);
