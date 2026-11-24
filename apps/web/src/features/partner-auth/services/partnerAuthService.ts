import { partnerSession } from '@/core/api/session';

/** Partner kimlik doğrulama çağrıları — paylaşımlı `@repo/http` auth API'si. */
export const partnerAuthService = partnerSession.authApi;
