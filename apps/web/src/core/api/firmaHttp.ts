import axios, { AxiosError, type AxiosResponse } from 'axios';
import { toast } from 'sonner';
import i18n from '@/core/i18n';
import type { ApiResponse } from '@/core/types/apiTypes';
import { useFirmaAuthStore } from '@/store/firmaAuthStore';

/**
 * Firma alanı için ayrı HTTP istemcisi.
 *
 * Bireysel kullanıcının `http`'sinden bağımsızdır: token'ı firmaAuthStore'dan
 * okur, 401'de firma oturumunu temizleyip /firma/login'e yönlendirir.
 * Zarf açma ve toast davranışı `http` ile aynıdır.
 */
export const firmaHttp = axios.create({
  baseURL: '/api',
  timeout: 15_000,
});

firmaHttp.interceptors.request.use((config) => {
  const token = useFirmaAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.headers['x-lang'] = i18n.resolvedLanguage ?? i18n.language;
  return config;
});

const MUTATING_METHODS = ['post', 'put', 'delete', 'patch'];

firmaHttp.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<unknown>>) => {
    const envelope = response.data;
    const method = response.config.method?.toLowerCase() ?? 'get';
    if (MUTATING_METHODS.includes(method) && envelope?.message) {
      toast.success(envelope.message);
    }
    (response as AxiosResponse).data = envelope?.data ?? null;
    return response;
  },
  (error: AxiosError<ApiResponse<unknown>>) => {
    if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
      return Promise.reject(error);
    }
    if (error.response?.status === 401) {
      useFirmaAuthStore.getState().clear();
      if (window.location.pathname !== '/firma/login') {
        window.location.href = '/firma/login';
      }
    }
    const message =
      error.response?.data?.message ?? i18n.t('common:status.unexpectedError');
    toast.error(message);
    return Promise.reject(error);
  },
);
