import type { ReactNode, ComponentType } from 'react';
import type {
  DeviceProtocol,
  DeviceStatus,
  DeviceTargetType,
  UpdatePolicy,
  UpdateChannel,
  ConfigSource,
  FirmwareMode,
} from '@repo/types';

export interface DeviceLoraConfig {
  gateway?: string;
  frequency?: number;
  spreadingFactor?: number;
}

export interface DeviceMqttConfig {
  host?: string;
  port?: number;
  topic?: string;
  username?: string;
  password?: string;
  qos?: number;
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
  hardwareType?: string;
  /** API geriye donuk alias */
  firmwareVersion?: string;
  currentFirmwareVersion?: string;
  currentFirmwareId?: string;
  lastSeenAt?: string;
  status: DeviceStatus;
  assignedToFirmId?: FirmaRef | null;
  configProfileId?: { _id: string; profileName: string } | null;
  configSource?: ConfigSource;
  protocol: DeviceProtocol;
  targetType: DeviceTargetType;
  targetEndpoint?: string;
  /** API geriye donuk alias */
  firmwareMode?: FirmwareMode;
  updatePolicy?: UpdatePolicy;
  /** @deprecated virtual — updatePolicy kullanın */
  otaEnabled?: boolean;
  updateChannel?: UpdateChannel;
  intervalSec: number;
  lora?: DeviceLoraConfig;
  mqtt?: DeviceMqttConfig;
  payload?: Record<string, unknown>;
  retry?: number;
  timeoutSec?: number;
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
