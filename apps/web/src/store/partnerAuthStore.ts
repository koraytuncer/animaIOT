import { partnerSession } from '@/core/api/session';

/** Partner auth store'u: `accessToken` (bellekte) + `profile` (kalıcı). */
export const usePartnerAuthStore = partnerSession.useAuthStore;
