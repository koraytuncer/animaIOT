import type { ReactNode, ComponentType } from 'react';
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
  hardwareId?: string;
  firmwareVersion?: string;
  lastSeenAt?: string;
  status: DeviceStatus;
  assignedToFirmId?: FirmaRef | null;
  configProfileId?: { _id: string; profileName: string } | null;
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

export interface DetailField {
  label: string;
  value?: string;
  children?: ReactNode;
  full?: boolean;
}

export interface DetailSection {
  title: string;
  icon: ComponentType<{ className?: string }>;
  iconClass?: string;
  gridCols: string;
  fields: DetailField[];
}
