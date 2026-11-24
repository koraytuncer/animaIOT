import { adminSession } from '@/core/api/session';

/** Admin auth store'u: `accessToken` (bellekte) + `profile` (kalıcı). */
export const useAuthStore = adminSession.useAuthStore;
