import { z } from 'zod';
import {
  DEVICE_PROTOCOL_VALUES,
  DEVICE_STATUS_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  FIRMWARE_MODE_VALUES,
} from '@repo/types';

export const deviceCreateSchema = z.object({
  deviceCode: z.string().min(1, 'Cihaz kodu zorunlu'),
  firmwareVersion: z.string().optional(),
  status: z.enum(DEVICE_STATUS_VALUES as [string, ...string[]]).optional(),
  assignedToFirmId: z.string().optional(),
  protocol: z.enum(DEVICE_PROTOCOL_VALUES as [string, ...string[]]).optional(),
  targetType: z.enum(DEVICE_TARGET_TYPE_VALUES as [string, ...string[]]).optional(),
  targetEndpoint: z.string().optional(),
  firmwareMode: z.enum(FIRMWARE_MODE_VALUES as [string, ...string[]]).optional(),
  otaEnabled: z.boolean().optional(),
  intervalSec: z.number().min(60, 'En az 60 saniye olmalı').optional(),
  lora: z
    .object({
      gateway: z.string().optional(),
      frequency: z.number().optional(),
      spreadingFactor: z.number().optional(),
    })
    .optional(),
});

export type DeviceCreateInput = z.infer<typeof deviceCreateSchema>;

export const deviceUpdateSchema = deviceCreateSchema.partial();

export type DeviceUpdateInput = z.infer<typeof deviceUpdateSchema>;

export const deviceConfigSchema = z.object({
  protocol: z.enum(DEVICE_PROTOCOL_VALUES as [string, ...string[]]).optional(),
  targetType: z.enum(DEVICE_TARGET_TYPE_VALUES as [string, ...string[]]).optional(),
  targetEndpoint: z.string().optional(),
  firmwareMode: z.enum(FIRMWARE_MODE_VALUES as [string, ...string[]]).optional(),
  otaEnabled: z.boolean().optional(),
  intervalSec: z.number().min(60, 'En az 60 saniye olmalı').optional(),
  lora: z
    .object({
      gateway: z.string().optional(),
      frequency: z.number().optional(),
      spreadingFactor: z.number().optional(),
    })
    .optional(),
});

export type DeviceConfigInput = z.infer<typeof deviceConfigSchema>;

export const firmwareUpdateSchema = z.object({
  firmwareVersion: z.string().min(1, 'Firmware versiyonu zorunlu'),
});

export type FirmwareUpdateInput = z.infer<typeof firmwareUpdateSchema>;
