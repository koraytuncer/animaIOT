import type { DeviceProtocol, DeviceTargetType, UpdatePolicy, UpdateChannel } from '@repo/types';
import type { DeviceLoraConfig, DeviceMqttConfig } from '@/features/devices/types/deviceTypes';

export interface ConfigProfile {
  _id: string;
  profileName: string;
  description?: string;
  protocol: DeviceProtocol;
  targetType: DeviceTargetType;
  targetEndpoint?: string;
  intervalSec: number;
  lora?: DeviceLoraConfig;
  mqtt?: DeviceMqttConfig;
  payload?: Record<string, unknown>;
  retry?: number;
  timeoutSec?: number;
  updatePolicy?: UpdatePolicy;
  updateChannel?: UpdateChannel;
  createdAt: string;
  updatedAt: string;
}

export type ConfigProfileCreateInput = Omit<ConfigProfile, '_id' | 'createdAt' | 'updatedAt'>;
export type ConfigProfileUpdateInput = Partial<ConfigProfileCreateInput>;
