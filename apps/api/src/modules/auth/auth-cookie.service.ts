import { ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import {
  AUTH_SESSION_HEADER,
  AUTH_SESSIONS,
  type AuthSession,
  refreshCookieName,
} from '@repo/types';
import { MESSAGES } from '../../common/messages';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Refresh cookie'nin gönderildiği yol — yalnızca auth uçları (login/refresh/logout/parola). */
export const REFRESH_COOKIE_PATH = '/api/auth';

type SameSite = 'strict' | 'lax' | 'none';

/** `Cookie` header'ını ayrıştırır (cookie-parser bağımlılığı olmadan). */
export function parseCookieHeader(header: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!header) return cookies;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index < 1) continue;
    const name = part.slice(0, index).trim();
    let value = part.slice(index + 1).trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    try {
      cookies[name] = decodeURIComponent(value);
    } catch {
      cookies[name] = value;
    }
  }
  return cookies;
}

/**
 * Tarayıcı istemcileri (web/admin) için refresh token'ı httpOnly cookie'de taşır.
 *
 * İstemci `x-auth-session: user | partner | admin` header'ı gönderirse "cookie modu"
 * devreye girer: refresh token gövdede dönmez, oturum türüne özel cookie'ye yazılır.
 * Header yoksa (mobil, API istemcileri) klasik gövde akışı aynen çalışır.
 */
@Injectable()
export class AuthCookieService {
  constructor(private readonly config: ConfigService) {}

  /** İstek cookie modundaysa oturum türünü, değilse null döner. */
  resolveSession(req: Request): AuthSession | null {
    const raw = req.headers[AUTH_SESSION_HEADER];
    const value = (Array.isArray(raw) ? raw[0] : raw)?.trim().toLowerCase();
    return AUTH_SESSIONS.includes(value as AuthSession) ? (value as AuthSession) : null;
  }

  readRefreshToken(req: Request, session: AuthSession): string | undefined {
    return parseCookieHeader(req.headers.cookie)[refreshCookieName(session)] || undefined;
  }

  setRefreshToken(res: Response, session: AuthSession, token: string): void {
    const days = Number(this.config.get('JWT_REFRESH_EXPIRES_DAYS', '30'));
    res.cookie(refreshCookieName(session), token, {
      ...this.baseOptions(),
      maxAge: days * DAY_MS,
    });
  }

  clearRefreshToken(res: Response, session: AuthSession): void {
    res.clearCookie(refreshCookieName(session), this.baseOptions());
  }

  /**
   * Cookie modundaki yanıtı hazırlar: refresh token cookie'ye yazılır ve gövdeden çıkarılır.
   * Gövde modunda (session yok) sonuç aynen döner.
   */
  deliver<T extends { refresh_token: string }>(
    req: Request,
    res: Response,
    result: T,
  ): T | Omit<T, 'refresh_token'> {
    const session = this.resolveSession(req);
    if (!session) return result;
    const { refresh_token, ...rest } = result;
    this.setRefreshToken(res, session, refresh_token);
    return rest;
  }

  /**
   * CSRF savunması: cookie ile yetkilenen uçlarda `Origin` izinli listede olmalı.
   * (SameSite + özel header'a ek katman.) CORS_ORIGINS tanımsızsa yalnızca geliştirmede serbesttir.
   */
  assertTrustedOrigin(req: Request): void {
    const allowed = (this.config.get<string>('CORS_ORIGINS') ?? '')
      .split(',')
      .map((o) => o.trim().replace(/\/$/, ''))
      .filter(Boolean);
    const isProduction = this.config.get<string>('NODE_ENV') === 'production';
    const origin = req.headers.origin?.replace(/\/$/, '');

    if (allowed.length === 0) {
      if (isProduction) throw new ForbiddenException(MESSAGES.auth.error.untrustedOrigin);
      return;
    }
    // Tarayıcılar POST isteklerinde Origin gönderir; yoksa production'da reddedilir.
    if (!origin) {
      if (isProduction) throw new ForbiddenException(MESSAGES.auth.error.untrustedOrigin);
      return;
    }
    if (!allowed.includes(origin)) {
      throw new ForbiddenException(MESSAGES.auth.error.untrustedOrigin);
    }
  }

  private baseOptions() {
    const isProduction = this.config.get<string>('NODE_ENV') === 'production';
    const sameSite = this.sameSite();
    const secureEnv = this.config.get<string>('AUTH_COOKIE_SECURE');
    // SameSite=None yalnızca Secure cookie ile geçerlidir.
    const secure =
      sameSite === 'none' ? true : secureEnv ? secureEnv === 'true' : isProduction;
    const domain = this.config.get<string>('AUTH_COOKIE_DOMAIN') || undefined;
    return {
      httpOnly: true,
      secure,
      sameSite,
      path: REFRESH_COOKIE_PATH,
      ...(domain ? { domain } : {}),
    };
  }

  private sameSite(): SameSite {
    const raw = (this.config.get<string>('AUTH_COOKIE_SAMESITE') ?? 'strict').toLowerCase();
    return raw === 'lax' || raw === 'none' ? raw : 'strict';
  }
}
