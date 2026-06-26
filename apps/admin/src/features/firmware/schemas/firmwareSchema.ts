import { z } from 'zod';

export const firmwareUploadSchema = z.object({
  version: z.string().min(1, 'Versiyon zorunlu'),
  hardwareType: z.string().min(1, 'Donanim tipi zorunlu'),
  description: z.string().optional(),
});

export type FirmwareUploadInput = z.infer<typeof firmwareUploadSchema>;

export const firmwareRolloutSchema = z.object({
  firmwareId: z.string().min(1, 'Firmware secimi zorunlu'),
  targetFirmIds: z.array(z.string()).optional(),
  targetDeviceIds: z.array(z.string()).optional(),
  scheduledAt: z.string().optional(),
});

export type FirmwareRolloutInput = z.infer<typeof firmwareRolloutSchema>;
