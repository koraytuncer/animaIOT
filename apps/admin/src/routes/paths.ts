export const ROUTES = {
  login: '/login',
  home: '/',
  account: '/account',
  firms: '/firms',
  firmDetail: '/firms/:id',
  devices: '/devices',
  tickets: '/tickets',
  ticketDetail: '/tickets/:id',
} as const;

export const firmDetailPath = (id: string) => `/firms/${id}`;
export const ticketDetailPath = (id: string) => `/tickets/${id}`;
