import type { DeviceProtocol, DeviceTargetType, FirmwareMode } from '@repo/types';
import type { DeviceLoraConfig } from '@/features/devices/types/deviceTypes';

export interface ConfigProfile {
  _id: string;
  profileName: string;
  description?: string;
  protocol: DeviceProtocol;
  targetType: DeviceTargetType;
  targetEndpoint?: string;
  intervalSec: number;
  firmwareMode: FirmwareMode;
  otaEnabled: boolean;
  lora?: DeviceLoraConfig;
  createdAt: string;
  updatedAt: string;
}

export type ConfigProfileCreateInput = Omit<ConfigProfile, '_id' | 'createdAt' | 'updatedAt'>;
export type ConfigProfileUpdateInput = Partial<ConfigProfileCreateInput>;
