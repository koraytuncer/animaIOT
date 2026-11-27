import { RESET_PASSWORD_PATHS } from '@repo/types';

export const ROUTES = {
  login: '/login',
  forgotPassword: '/forgot-password',
  /** E-postadaki sıfırlama bağlantısının hedefi — backend aynı sabitle bağlantı kurar. */
  resetPassword: RESET_PASSWORD_PATHS.admin,
  home: '/',
  account: '/account',
  partners: '/partners',
  partnerDetail: '/partners/:id',
  devices: '/devices',
  tickets: '/tickets',
  ticketDetail: '/tickets/:id',
  firmware: '/firmware',
  firmwareDetail: '/firmware/:id',
  auditLogs: '/audit-logs',
  gateways: '/gateways',
  gatewayDetail: '/gateways/:id',
  adminUsers: '/admin-users',
  adminUserDetail: '/admin-users/:id',
  integrations: '/integrations',
  integrationDetail: '/integrations/:id',
  settings: '/settings',
  configProfiles: '/config-profiles',
  ota: '/ota',
  otaDetail: '/ota/:id',
  alarmRules: '/alarm-rules',
  simulator: '/simulator',
} as const;

export const partnerDetailPath = (id: string) => `/partners/${id}`;
export const ticketDetailPath = (id: string) => `/tickets/${id}`;
export const firmwareDetailPath = (id: string) => `/firmware/${id}`;
export const gatewayDetailPath = (id: string) => `/gateways/${id}`;
export const adminUserDetailPath = (id: string) => `/admin-users/${id}`;
export const integrationDetailPath = (id: string) => `/integrations/${id}`;
export const otaDetailPath = (id: string) => `/ota/${id}`;
