import { z } from 'zod';
import {
  DEVICE_PROTOCOL_VALUES,
  DEVICE_STATUS_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  UPDATE_POLICY_VALUES,
  UPDATE_CHANNEL_VALUES,
  CONFIG_APPLY_MODE_VALUES,
} from '@repo/types';

export const deviceCreateSchema = z.object({
  deviceCode: z.string().min(1, 'Cihaz kodu zorunlu'),
  hardwareId: z.string().optional(),
  hardwareType: z.string().optional(),
  status: z.enum(DEVICE_STATUS_VALUES as [string, ...string[]]).optional(),
  assignedToPartnerId: z.string().optional(),
  targetEndpoint: z.string().optional(),
});

export type DeviceCreateInput = z.infer<typeof deviceCreateSchema>;

export const deviceBulkCreateSchema = z.object({
  prefix: z.string().min(1, 'Önek zorunlu'),
  batchCode: z.string().min(1, 'Parti kodu zorunlu'),
  count: z.number().min(1, 'En az 1 adet olmalı'),
  assignedToPartnerId: z.string().optional(),
  hardwareType: z.string().optional(),
  targetEndpoint: z.string().optional(),
});

export type DeviceBulkCreateInput = z.infer<typeof deviceBulkCreateSchema>;

export const deviceUpdateSchema = deviceCreateSchema.partial();

export type DeviceUpdateInput = z.infer<typeof deviceUpdateSchema>;

export const deviceConfigSchema = z.object({
  applyMode: z.enum(CONFIG_APPLY_MODE_VALUES as [string, ...string[]]).optional(),
  configProfileId: z.string().nullable().optional(),
  protocol: z.enum(DEVICE_PROTOCOL_VALUES as [string, ...string[]]).optional(),
  targetType: z.enum(DEVICE_TARGET_TYPE_VALUES as [string, ...string[]]).optional(),
  targetEndpoint: z.string().optional(),
  updatePolicy: z.enum(UPDATE_POLICY_VALUES as [string, ...string[]]).optional(),
  updateChannel: z.enum(UPDATE_CHANNEL_VALUES as [string, ...string[]]).optional(),
  intervalSec: z.number().min(60, 'En az 60 saniye olmalı').optional(),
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
  payload: z.record(z.string(), z.unknown()).optional(),
  retry: z.number().min(0).optional(),
  timeoutSec: z.number().min(1).optional(),
});

export type DeviceConfigInput = z.infer<typeof deviceConfigSchema>;

export const firmwareUpdateSchema = z.object({
  firmwareVersion: z.string().min(1, 'Firmware versiyonu zorunlu'),
});

export type FirmwareUpdateInput = z.infer<typeof firmwareUpdateSchema>;

export const bulkDeviceConfigSchema = z.object({
  deviceIds: z.array(z.string()).min(1, 'En az bir cihaz seçilmeli'),
  applyMode: z.enum(CONFIG_APPLY_MODE_VALUES as [string, ...string[]]).optional(),
  configProfileId: z.string().nullable().optional(),
  protocol: z.enum(DEVICE_PROTOCOL_VALUES as [string, ...string[]]).optional(),
  targetType: z.enum(DEVICE_TARGET_TYPE_VALUES as [string, ...string[]]).optional(),
  targetEndpoint: z.string().optional(),
  updatePolicy: z.enum(UPDATE_POLICY_VALUES as [string, ...string[]]).optional(),
  updateChannel: z.enum(UPDATE_CHANNEL_VALUES as [string, ...string[]]).optional(),
  intervalSec: z.number().min(60, 'En az 60 saniye olmalı').optional(),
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
  payload: z.record(z.string(), z.unknown()).optional(),
  retry: z.number().min(0).optional(),
  timeoutSec: z.number().min(1).optional(),
});

export type BulkDeviceConfigInput = z.infer<typeof bulkDeviceConfigSchema>;
