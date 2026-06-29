import { z } from 'zod';

export const firmwareUploadSchema = z.object({
  version: z.string().min(1, 'Versiyon zorunlu'),
  hardwareType: z.string().min(1, 'Donanim tipi zorunlu'),
  releaseNote: z.string().optional(),
  channel: z.enum(['stable', 'beta', 'dev']),
});

export type FirmwareUploadInput = z.infer<typeof firmwareUploadSchema>;

export const ROLLOUT_TARGET_TYPE_VALUES = [
  'all',
  'firms',
  'devices',
  'hardware_type',
] as const;
export type RolloutTargetType = (typeof ROLLOUT_TARGET_TYPE_VALUES)[number];

export const firmwareRolloutSchema = z.object({
  firmwareId: z.string().min(1, 'Firmware secimi zorunlu'),
  targetType: z.enum(ROLLOUT_TARGET_TYPE_VALUES),
  targetFirmIds: z.array(z.string()).optional(),
  targetDeviceIds: z.array(z.string()).optional(),
  targetHardwareType: z.string().optional(),
  scheduleType: z.enum(['immediate', 'scheduled']),
  scheduledAt: z.string().optional(),
  percentage: z.number().min(1).max(100).optional(),
  rollbackFirmwareId: z.string().optional(),
});

export type FirmwareRolloutInput = z.infer<typeof firmwareRolloutSchema>;
