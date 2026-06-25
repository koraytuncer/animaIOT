export const ROUTES = {
  login: '/login',
  home: '/',
  account: '/account',
  firms: '/firms',
  firmDetail: '/firms/:id',
  devices: '/devices',
  deviceDetail: '/devices/:id',
  tickets: '/tickets',
} as const;

export const firmDetailPath = (id: string) => `/firms/${id}`;
export const deviceDetailPath = (id: string) => `/devices/${id}`;
