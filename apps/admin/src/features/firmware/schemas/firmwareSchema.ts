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
  'partners',
  'devices',
  'hardware_type',
] as const;
export type RolloutTargetType = (typeof ROLLOUT_TARGET_TYPE_VALUES)[number];

export const firmwareRolloutSchema = z
  .object({
    firmwareId: z.string().min(1, 'Firmware secimi zorunlu'),
    targetType: z.enum(ROLLOUT_TARGET_TYPE_VALUES),
    targetPartnerIds: z.array(z.string()).optional(),
    targetDeviceIds: z.array(z.string()).optional(),
    targetHardwareType: z.string().optional(),
    scheduleType: z.enum(['immediate', 'scheduled']),
    scheduledAt: z.string().optional(),
    percentage: z.number().min(1).max(100).optional(),
    rollbackFirmwareId: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.scheduleType === 'scheduled' && !data.scheduledAt) {
      ctx.addIssue({
        code: 'custom',
        path: ['scheduledAt'],
        message: 'Zamanlanmis dagitim icin baslangic zamani zorunlu',
      });
    }
    if (data.targetType === 'partners' && (!data.targetPartnerIds || data.targetPartnerIds.length === 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['targetPartnerIds'],
        message: 'En az bir partner secilmeli',
      });
    }
    if (data.targetType === 'devices' && (!data.targetDeviceIds || data.targetDeviceIds.length === 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['targetDeviceIds'],
        message: 'En az bir cihaz secilmeli',
      });
    }
  });

export type FirmwareRolloutInput = z.infer<typeof firmwareRolloutSchema>;
