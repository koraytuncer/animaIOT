export type DeviceStatus = 'online' | 'offline' | 'unknown';

export interface Device {
  _id: string;
  farmId: string;
  deviceCode: string;
  firmwareVersion?: string;
  lastSeenAt?: string;
  status: DeviceStatus;
}
