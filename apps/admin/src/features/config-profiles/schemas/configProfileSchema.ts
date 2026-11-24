import { z } from 'zod';
import {
  DEVICE_PROTOCOL_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  DeviceProtocol,
  DeviceTargetType,
  UpdatePolicy,
  UPDATE_POLICY_VALUES,
  UpdateChannel,
  UPDATE_CHANNEL_VALUES,
} from '@repo/types';

export const profileFormSchema = z.object({
  profileName: z.string().trim().min(1, 'Profil adı zorunlu'),
  description: z.string().optional(),
  protocol: z.enum(DEVICE_PROTOCOL_VALUES as [DeviceProtocol, ...DeviceProtocol[]]),
  targetType: z.enum(DEVICE_TARGET_TYPE_VALUES as [DeviceTargetType, ...DeviceTargetType[]]),
  targetEndpoint: z.string().optional(),
  intervalSec: z.number().min(60, 'En az 60 saniye olmalı'),
  lora: z
    .object({
      gateway: z.string().optional(),
      frequency: z.number().optional(),
      spreadingFactor: z.number().optional(),
    })
    .optional(),
  mqtt: z
    .object({
      host: z.string().optional(),
      port: z.number().optional(),
      topic: z.string().optional(),
      username: z.string().optional(),
      password: z.string().optional(),
      qos: z.number().optional(),
    })
    .optional(),
  retry: z.number().min(0).optional(),
  timeoutSec: z.number().min(1).optional(),
  updatePolicy: z.enum(UPDATE_POLICY_VALUES as [UpdatePolicy, ...UpdatePolicy[]]),
  updateChannel: z.enum(UPDATE_CHANNEL_VALUES as [UpdateChannel, ...UpdateChannel[]]),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
