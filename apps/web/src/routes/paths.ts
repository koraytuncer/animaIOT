export const ROUTES = {
  login: '/login',
  register: '/register',
  onboarding: '/onboarding',
  home: '/',
  farms: '/farms',
  animals: '/animals',
  animalDetail: '/animals/:id',
  devices: '/devices',
} as const;

/** Firma (kurumsal) alanı — bireysel kullanıcıdan ayrı namespace. */
export const FIRMA_ROUTES = {
  login: '/firma/login',
  onboarding: '/firma/onboarding',
  devices: '/firma/devices',
  deviceDetail: '/firma/devices/:id',
  tickets: '/firma/tickets',
  ticketDetail: '/firma/tickets/:id',
  alarmRules: '/firma/alarm-rules',
  settings: '/firma/settings',
} as const;

/** :id parametreli firma cihaz detayı yolu üretir. */
export const firmaDeviceDetailPath = (id: string) => `/firma/devices/${id}`;

/** :id parametreli firma ticket detayı yolu üretir. */
export const firmaTicketDetailPath = (id: string) => `/firma/tickets/${id}`;
