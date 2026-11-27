import { createWebSession } from '@repo/http/web';
import type { AuthUserProfile } from '@repo/types';
import { queryClient } from '@/core/api/queryClient';
import { ROUTES } from '@/routes/paths';

/**
 * Admin oturumu. Refresh token httpOnly cookie'de (`animaiot_rt_admin`), access token yalnızca
 * bellekte; localStorage'da sadece profil durur. Kurulum paylaşımlı `@repo/http/web`'tedir
 * (web paneli ile tek kaynak). Admin paneli sabit Türkçe çalışır.
 */
export const adminSession = createWebSession<AuthUserProfile>({
  session: 'admin',
  storageKey: 'animaiot-admin-auth',
  loginPath: ROUTES.login,
  queryClient,
  getLang: () => 'tr',
  getFallbackErrorMessage: () => 'Beklenmeyen bir hata oluştu.',
  getNetworkErrorMessage: () => 'Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.',
});
