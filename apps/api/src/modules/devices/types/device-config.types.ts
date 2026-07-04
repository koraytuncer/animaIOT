import { UpdatePolicy, UpdateChannel } from '@repo/types';

export interface EffectiveOtaPolicy {
  updatePolicy: UpdatePolicy;
  updateChannel: UpdateChannel;
}

export interface EffectiveDeviceConfig {
  deviceCode: string;
  protocol?: string;
  targetType?: string;
  targetEndpoint?: string;
  intervalSec?: number;
  lora?: unknown;
  mqtt?: unknown;
  payload?: Record<string, unknown>;
  retry?: number;
  timeoutSec?: number;
  updatePolicy: UpdatePolicy;
  updateChannel: UpdateChannel;
  configHash: string;
}
