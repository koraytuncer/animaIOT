import { adminSession } from '@/core/api/session';

/** Admin paneli HTTP istemcisi — 401'de cookie ile sessiz refresh, olmazsa /login. */
export const http = adminSession.http;
