import { z } from 'zod';

export const alarmThresholdsSchema = z.object({
  bodyTemperatureMin: z.number(),
  bodyTemperatureMax: z.number(),
  heartRateMin: z.number().min(0),
  heartRateMax: z.number().min(0),
  batteryMin: z.number().min(0).max(100),
  coverOpenAlert: z.boolean(),
});

export const systemAlarmRuleSchema = z.object({
  thresholds: alarmThresholdsSchema,
  enabled: z.boolean().optional(),
});

export type SystemAlarmRuleInput = z.infer<typeof systemAlarmRuleSchema>;
