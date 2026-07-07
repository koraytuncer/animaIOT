import type {
  ConfigSource,
  DeviceProtocol,
  DeviceTargetType,
  FirmwareMode,
  UpdateChannel,
  UpdatePolicy,
  DeviceStatus,
} from '@repo/types';
import type { ComponentType, ReactNode } from 'react';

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

export interface PartnerRef {
  _id: string;
  name: string;
  email?: string;
}

export interface FarmRef {
  _id: string;
  name: string;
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
  configProfileId?: {
    _id: string;
    profileName: string;
    updatePolicy?: UpdatePolicy;
    updateChannel?: UpdateChannel;
  } | null;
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
  status: DeviceStatus;
  assignedToPartnerId?: string | PartnerRef | null;
  farmId?: string | FarmRef | null;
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
