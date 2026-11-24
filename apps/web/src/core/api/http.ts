import { userSession } from '@/core/api/session';

/** Bireysel kullanıcı HTTP istemcisi — 401'de cookie ile sessiz refresh, olmazsa /login. */
export const http = userSession.http;
