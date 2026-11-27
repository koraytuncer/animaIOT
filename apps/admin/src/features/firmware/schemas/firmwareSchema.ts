import { z } from 'zod';
import {
  ROLLOUT_SCHEDULE_TYPE_VALUES,
  ROLLOUT_TARGET_TYPE_VALUES,
  RolloutScheduleType,
  RolloutTargetType,
  UPDATE_CHANNEL_VALUES,
  UpdateChannel,
} from '@repo/types';

export const firmwareUploadSchema = z.object({
  version: z.string().trim().min(1, 'Versiyon zorunlu'),
  hardwareType: z.string().trim().min(1, 'Donanim tipi zorunlu'),
  releaseNote: z.string().optional(),
  channel: z.enum(UPDATE_CHANNEL_VALUES),
  // Opsiyonel bütünlük denetimi: sunucu yüklenen dosyanın SHA-256'sını bununla karşılaştırır.
  expectedSha256: z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{64}$/, 'SHA-256 64 hex karakter olmalı')
    .optional()
    .or(z.literal('')),
});

export type FirmwareUploadInput = z.infer<typeof firmwareUploadSchema>;
export type { RolloutTargetType, RolloutScheduleType, UpdateChannel };

const rolloutTargetValues = ROLLOUT_TARGET_TYPE_VALUES.filter(
  (v) => v !== RolloutTargetType.ConfigProfile && v !== RolloutTargetType.HardwareType,
);

export const firmwareRolloutSchema = z
  .object({
    firmwareId: z.string().trim().min(1, 'Firmware secimi zorunlu'),
    targetType: z.enum(rolloutTargetValues as [RolloutTargetType, ...RolloutTargetType[]]),
    targetPartnerIds: z.array(z.string()).optional(),
    targetDeviceIds: z.array(z.string()).optional(),
    targetHardwareType: z.string().optional(),
    scheduleType: z.enum(ROLLOUT_SCHEDULE_TYPE_VALUES),
    scheduledAt: z.string().optional(),
    percentage: z.number().int().min(1).max(100).optional(),
    // Tamamlanan güncellemelerdeki hata oranı bu yüzdeye ulaşırsa rollout otomatik durur.
    failureThresholdPercent: z.number().int().min(1).max(100).optional(),
    // Dağıtım durdurulursa / "iptal et ve geri al" seçilirse cihazların döneceği sürüm (boş → önceki sürüm).
    rollbackFirmwareId: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.scheduleType === RolloutScheduleType.Scheduled && !data.scheduledAt) {
      ctx.addIssue({
        code: 'custom',
        path: ['scheduledAt'],
        message: 'Zamanlanmis dagitim icin baslangic zamani zorunlu',
      });
    }
    if (data.targetType === RolloutTargetType.Partners && (!data.targetPartnerIds || data.targetPartnerIds.length === 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['targetPartnerIds'],
        message: 'En az bir partner secilmeli',
      });
    }
    if (data.targetType === RolloutTargetType.Devices && (!data.targetDeviceIds || data.targetDeviceIds.length === 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['targetDeviceIds'],
        message: 'En az bir cihaz secilmeli',
      });
    }
  });

export type FirmwareRolloutInput = z.infer<typeof firmwareRolloutSchema>;
