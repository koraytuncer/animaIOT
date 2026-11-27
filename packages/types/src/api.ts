/**
 * API sözleşmesinin sabitleri — backend (NestJS) ve tüm istemciler (web, admin, mobil)
 * aynı kaynaktan okur. Yol/başlık adı değişirse tek yerden değişir.
 */

/** Tüm REST uçlarının global öneki (`app.setGlobalPrefix`). */
export const API_PREFIX = '/api';

/** İstemci isteği için varsayılan zaman aşımı (ms). */
export const API_TIMEOUT_MS = 15_000;

/** Yanıt mesajlarının dili — backend nestjs-i18n bu başlığa göre çevirir. */
export const LANG_HEADER = 'x-lang';

/**
 * Tarayıcı istemcilerinin oturum türü başlığı. Gönderildiğinde backend "cookie modu"na geçer:
 * refresh token gövdede değil, oturuma özel httpOnly cookie'de taşınır.
 * Gönderilmezse (mobil, API istemcileri) refresh token gövdede döner/beklenir.
 */
export const AUTH_SESSION_HEADER = 'x-auth-session';

/** Aynı origin'de birden çok oturum yaşayabildiği için (web: bireysel + partner) tür başına ayrı cookie. */
export const AUTH_SESSIONS = ['user', 'partner', 'admin'] as const;
export type AuthSession = (typeof AUTH_SESSIONS)[number];

/** Oturum türüne ait httpOnly refresh cookie adı. */
export function refreshCookieName(session: AuthSession): string {
  return `animaiot_rt_${session}`;
}

/** Parola alt/üst sınırı — bcrypt 72 bayttan sonrasını yok sayar. */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72;

/** Kimlik doğrulama uçları (API_PREFIX'e göreli). */
export const AUTH_ROUTES = {
  login: '/auth/login',
  register: '/auth/register',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  changePassword: '/auth/change-password',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  me: '/auth/me',
  partnerLogin: '/partners/login',
} as const;

/**
 * Parola sıfırlama sayfasının panel içindeki yolu — backend e-postadaki bağlantıyı hesap
 * türüne göre bu yolla kurar (`<panel adresi><yol>?token=...`), paneller rotayı aynı sabitten tanımlar.
 * user → web bireysel alan, partner → web partner alanı, admin → admin paneli.
 */
export const RESET_PASSWORD_PATHS: Readonly<Record<AuthSession, string>> = {
  user: '/reset-password',
  partner: '/partner/reset-password',
  admin: '/reset-password',
};

/** Sıfırlama bağlantısında tek kullanımlık token'ı taşıyan sorgu parametresi. */
export const RESET_PASSWORD_TOKEN_PARAM = 'token';

/**
 * 401'in "oturum süresi doldu" değil "kimlik bilgisi hatalı" anlamına geldiği uçlar —
 * istemci bunlarda sessiz refresh denemez ve oturumu temizlemez. Oturumsuz çağrılan
 * şifre sıfırlama uçları da buradadır (eski bir oturum varsa önce yenileme yapılmasın).
 */
export const CREDENTIAL_ROUTES: readonly string[] = [
  AUTH_ROUTES.login,
  AUTH_ROUTES.register,
  AUTH_ROUTES.partnerLogin,
  AUTH_ROUTES.forgotPassword,
  AUTH_ROUTES.resetPassword,
];
