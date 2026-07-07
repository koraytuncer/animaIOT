import type { DeviceStatus } from '@repo/types';

export type { DeviceStatus };

export interface Device {
  _id: string;
  farmId: string;
  deviceCode: string;
  firmwareVersion?: string;
  lastSeenAt?: string;
  status: DeviceStatus;
}
