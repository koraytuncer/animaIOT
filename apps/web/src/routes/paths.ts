import { RESET_PASSWORD_PATHS } from '@repo/types';

export const ROUTES = {
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  /** E-postadaki sıfırlama bağlantısının hedefi — backend aynı sabitle bağlantı kurar. */
  resetPassword: RESET_PASSWORD_PATHS.user,
  onboarding: '/onboarding',
  home: '/',
  farms: '/farms',
  animals: '/animals',
  animalDetail: '/animals/:id',
  devices: '/devices',
  settings: '/settings',
} as const;

/** Partner (kurumsal) alanı — bireysel kullanıcıdan ayrı namespace. */
export const PARTNER_ROUTES = {
  login: '/partner/login',
  forgotPassword: '/partner/forgot-password',
  resetPassword: RESET_PASSWORD_PATHS.partner,
  onboarding: '/partner/onboarding',
  devices: '/partner/devices',
  deviceDetail: '/partner/devices/:id',
  tickets: '/partner/tickets',
  ticketDetail: '/partner/tickets/:id',
  alarmRules: '/partner/alarm-rules',
  settings: '/partner/settings',
} as const;

/** :id parametreli partner cihaz detayı yolu üretir. */
export const partnerDeviceDetailPath = (id: string) => `/partner/devices/${id}`;

/** :id parametreli partner ticket detayı yolu üretir. */
export const partnerTicketDetailPath = (id: string) => `/partner/tickets/${id}`;
