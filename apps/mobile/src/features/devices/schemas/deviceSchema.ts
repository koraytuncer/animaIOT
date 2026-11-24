import { z } from 'zod';
import i18n from '@/i18n';

export const deviceStatuses = ['online', 'offline', 'unknown'] as const;

/**
 * Çiftçi cihazı "sahiplenerek" ekler: envanterdeki cihazın kodu + kutudaki aktivasyon kodu.
 * (Web'deki deviceClaimSchema ile aynı sözleşme — POST /devices/claim.)
 */
export const deviceClaimSchema = z.object({
  deviceCode: z
    .string()
    .trim()
    .min(1, { error: () => i18n.t('devices:validation.deviceCodeRequired') }),
  pairingCode: z
    .string()
    .trim()
    .min(6, { error: () => i18n.t('devices:validation.pairingCodeRequired') })
    .max(8, { error: () => i18n.t('devices:validation.pairingCodeRequired') }),
});

export const assignmentSchema = z.object({
  animalId: z.string().min(1, { error: () => i18n.t('devices:validation.animalRequired') }),
});

export type DeviceClaimValues = z.infer<typeof deviceClaimSchema>;
export type AssignmentFormValues = z.infer<typeof assignmentSchema>;
