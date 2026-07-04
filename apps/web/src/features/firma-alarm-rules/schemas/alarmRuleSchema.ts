import { z } from 'zod';
import i18n from '@/core/i18n';

const requiredNumber = () =>
  z.number({ error: () => i18n.t('firma:alarmRules.validation.required') });

export const firmaAlarmRuleSchema = z
  .object({
    thresholds: z.object({
      bodyTemperatureMin: requiredNumber(),
      bodyTemperatureMax: requiredNumber(),
      heartRateMin: requiredNumber().min(0),
      heartRateMax: requiredNumber().min(0),
      batteryMin: requiredNumber().min(0).max(100),
      coverOpenAlert: z.boolean(),
    }),
    enabled: z.boolean(),
  })
  .refine((v) => v.thresholds.bodyTemperatureMax > v.thresholds.bodyTemperatureMin, {
    path: ['thresholds', 'bodyTemperatureMax'],
    error: () => i18n.t('firma:alarmRules.validation.maxGreaterThanMin'),
  })
  .refine((v) => v.thresholds.heartRateMax > v.thresholds.heartRateMin, {
    path: ['thresholds', 'heartRateMax'],
    error: () => i18n.t('firma:alarmRules.validation.maxGreaterThanMin'),
  });

export type FirmaAlarmRuleInput = z.infer<typeof firmaAlarmRuleSchema>;
