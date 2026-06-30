import axios, { AxiosError, type AxiosResponse } from 'axios';
import { toast } from 'sonner';
import i18n from '@/core/i18n';
import type { ApiResponse } from '@/core/types/apiTypes';

const MUTATING_METHODS = ['post', 'put', 'delete', 'patch'];

interface CreateHttpClientOptions {
  getToken: () => string | null | undefined;
  clearSession: () => void;
  loginPath: string;
}

/**
 * Standart zarfı ({ success, message, data }) açan, merkezî toast bildirimi
 * ve 401'de oturum temizleyip login'e yönlendiren ortak axios istemcisi.
 * `http` ve `firmaHttp` bu factory'nin farklı oturum kaynaklarıyla kurulmuş halleridir.
 */
export function createHttpClient({ getToken, clearSession, loginPath }: CreateHttpClientOptions) {
  const client = axios.create({
    baseURL: '/api',
    timeout: 15_000,
  });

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
        clearSession();
        if (window.location.pathname !== loginPath) {
          window.location.href = loginPath;
        }
      }

      const message = error.response?.data?.message ?? i18n.t('common:status.unexpectedError');
      toast.error(message);

      return Promise.reject(error);
    },
  );

  return client;
}
