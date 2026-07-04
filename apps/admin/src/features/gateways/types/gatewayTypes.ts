import type { GatewayStatus } from '@repo/types';
import type { AdminDevice } from '@/features/devices/types/deviceTypes';

export interface GatewayLocation {
  lat: number;
  lng: number;
  address?: string;
}

export interface Gateway {
  _id: string;
  gatewayCode: string;
  name: string;
  status: GatewayStatus;
  signalQuality: number;
  location?: GatewayLocation;
  frequency: number;
  connectedDeviceCount: number;
  lastSeenAt?: string;
  partnerId?: string;
  partnerName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GatewayDetail {
  gateway: Gateway;
  connectedDevices: AdminDevice[];
}
