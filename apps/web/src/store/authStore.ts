import { userSession } from '@/core/api/session';

/** Bireysel kullanıcı auth store'u: `accessToken` (bellekte) + `profile` (kalıcı). */
export const useAuthStore = userSession.useAuthStore;
