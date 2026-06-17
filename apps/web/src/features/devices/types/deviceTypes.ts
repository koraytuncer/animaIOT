export type DeviceStatus = 'online' | 'offline' | 'unknown';

export const DEVICE_STATUS_LABELS: Record<DeviceStatus, string> = {
  online: 'Çevrimiçi',
  offline: 'Çevrimdışı',
  unknown: 'Bilinmiyor',
};

export interface Device {
  _id: string;
  farmId: string;
  deviceCode: string;
  firmwareVersion?: string;
  lastSeenAt?: string;
  status: DeviceStatus;
}
