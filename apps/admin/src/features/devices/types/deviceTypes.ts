import type {
  DeviceProtocol,
  DeviceStatus,
  DeviceTargetType,
  FirmwareMode,
} from '@repo/types';

export interface DeviceLoraConfig {
  gateway?: string;
  frequency?: number;
  spreadingFactor?: number;
}

export interface FirmaRef {
  _id: string;
  name: string;
  email?: string;
}

export interface AdminDevice {
  _id: string;
  deviceCode: string;
  firmwareVersion?: string;
  lastSeenAt?: string;
  status: DeviceStatus;
  assignedToFirmId?: FirmaRef | null;
  protocol: DeviceProtocol;
  targetType: DeviceTargetType;
  targetEndpoint?: string;
  firmwareMode: FirmwareMode;
  otaEnabled: boolean;
  intervalSec: number;
  lora?: DeviceLoraConfig;
  createdAt: string;
  updatedAt: string;
}

export interface DeviceAnimalInfo {
  earTag: string;
  name?: string;
}

export interface DeviceDetail {
  device: AdminDevice;
  animal: DeviceAnimalInfo | null;
}
