import { z } from 'zod';
import i18n from '@/core/i18n';

export const deviceStatuses = ['online', 'offline', 'unknown'] as const;

export const deviceClaimSchema = z.object({
  deviceCode: z.string().trim().min(1, { error: () => i18n.t('devices:validation.deviceCodeRequired') }),
  pairingCode: z
    .string()
    .min(6, { error: () => i18n.t('devices:validation.pairingCodeRequired') })
    .max(8, { error: () => i18n.t('devices:validation.pairingCodeRequired') }),
});

export const deviceCreateSchema = deviceClaimSchema;

export const deviceUpdateSchema = z.object({
  status: z.enum(deviceStatuses).optional(),
});

export const assignmentSchema = z.object({
  animalId: z.string().trim().min(1, { error: () => i18n.t('devices:validation.animalRequired') }),
});

export type DeviceClaimValues = z.infer<typeof deviceClaimSchema>;
export type DeviceCreateValues = DeviceClaimValues;
export type DeviceUpdateValues = z.infer<typeof deviceUpdateSchema>;
export type AssignmentFormValues = z.infer<typeof assignmentSchema>;
