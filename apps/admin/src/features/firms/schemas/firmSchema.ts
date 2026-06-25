import { z } from 'zod';
import {
  DEVICE_PROTOCOL_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  FIRMWARE_MODE_VALUES,
} from '@repo/types';

export const firmSettingsSchema = z.object({
  webhookUrl: z.string().url('Geçerli bir URL girin').optional().or(z.literal('')),
  status: z.enum(['pending', 'active', 'suspended']).optional(),
});

export type FirmSettingsInput = z.infer<typeof firmSettingsSchema>;

export const firmConfigSchema = z.object({
  protocol: z.enum(DEVICE_PROTOCOL_VALUES as [string, ...string[]]).optional(),
  targetType: z.enum(DEVICE_TARGET_TYPE_VALUES as [string, ...string[]]).optional(),
  targetEndpoint: z.string().optional(),
  firmwareMode: z.enum(FIRMWARE_MODE_VALUES as [string, ...string[]]).optional(),
  intervalSec: z.number().min(60, 'En az 60 saniye olmalı').optional(),
  lora: z
    .object({
      gateway: z.string().optional(),
      frequency: z.number().optional(),
      spreadingFactor: z.number().optional(),
    })
    .optional(),
});

export type FirmConfigInput = z.infer<typeof firmConfigSchema>;
