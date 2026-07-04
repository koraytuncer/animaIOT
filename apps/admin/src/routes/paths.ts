export const ROUTES = {
  login: '/login',
  home: '/',
  account: '/account',
  firms: '/firms',
  firmDetail: '/firms/:id',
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

export const firmDetailPath = (id: string) => `/firms/${id}`;
export const ticketDetailPath = (id: string) => `/tickets/${id}`;
export const firmwareDetailPath = (id: string) => `/firmware/${id}`;
export const gatewayDetailPath = (id: string) => `/gateways/${id}`;
export const adminUserDetailPath = (id: string) => `/admin-users/${id}`;
export const integrationDetailPath = (id: string) => `/integrations/${id}`;
export const otaDetailPath = (id: string) => `/ota/${id}`;
