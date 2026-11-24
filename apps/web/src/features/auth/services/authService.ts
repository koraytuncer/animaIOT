import { userSession } from '@/core/api/session';

/** Kimlik doğrulama çağrıları — paylaşımlı `@repo/http` auth API'si (admin ve mobil ile ortak). */
export const authService = userSession.authApi;
