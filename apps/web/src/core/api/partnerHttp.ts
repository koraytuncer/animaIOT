import { partnerSession } from '@/core/api/session';

/** Partner alanı HTTP istemcisi — 401'de cookie ile sessiz refresh, olmazsa /partner/login. */
export const partnerHttp = partnerSession.http;
