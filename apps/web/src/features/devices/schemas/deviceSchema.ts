import { z } from 'zod';
import i18n from '@/core/i18n';

export const deviceStatuses = ['online', 'offline', 'unknown'] as const;

export const deviceCreateSchema = z.object({
  deviceCode: z.string().min(1, { error: () => i18n.t('devices:validation.deviceRequired') }),
});

export const deviceUpdateSchema = z.object({
  status: z.enum(deviceStatuses).optional(),
});

export const assignmentSchema = z.object({
  animalId: z.string().min(1, { error: () => i18n.t('devices:validation.animalRequired') }),
});

export type DeviceCreateValues = z.infer<typeof deviceCreateSchema>;
export type DeviceUpdateValues = z.infer<typeof deviceUpdateSchema>;
export type AssignmentFormValues = z.infer<typeof assignmentSchema>;
