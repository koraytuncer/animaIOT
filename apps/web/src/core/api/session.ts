import { createWebSession } from '@repo/http/web';
import type { AuthUserProfile, PartnerSelfProfile } from '@repo/types';
import i18n from '@/core/i18n';
import { queryClient } from '@/core/api/queryClient';
import { useFarmStore } from '@/store/farmStore';

const getLang = () => i18n.resolvedLanguage ?? i18n.language;
const getFallbackErrorMessage = () => i18n.t('common:status.unexpectedError');
const getNetworkErrorMessage = () => i18n.t('common:status.networkError');

/**
 * Bireysel kullanıcı oturumu. Refresh token httpOnly cookie'de (`animaiot_rt_user`), access token
 * yalnızca bellekte; localStorage'da sadece profil durur. Kurulum paylaşımlı `@repo/http/web`'tedir.
 */
export const userSession = createWebSession<AuthUserProfile>({
  session: 'user',
  storageKey: 'animaiot-auth',
  loginPath: '/login',
  queryClient,
  getLang,
  getFallbackErrorMessage,
  getNetworkErrorMessage,
  // Oturum kapanırken aktif çiftlik seçimi de sıfırlanır.
  onClear: () => useFarmStore.getState().clear(),
});

/** Partner oturumu — bireysel oturumdan tamamen ayrı cookie (`animaiot_rt_partner`) ve store. */
export const partnerSession = createWebSession<PartnerSelfProfile>({
  session: 'partner',
  storageKey: 'animaiot-partner-auth',
  loginPath: '/partner/login',
  queryClient,
  getLang,
  getFallbackErrorMessage,
  getNetworkErrorMessage,
});
