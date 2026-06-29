import { z } from 'zod';

export const alarmThresholdsSchema = z.object({
  temperatureMin: z.number(),
  temperatureMax: z.number(),
  humidityMin: z.number().min(0).max(100),
  humidityMax: z.number().min(0).max(100),
  batteryMin: z.number().min(0).max(100),
});

export const systemAlarmRuleSchema = z.object({
  thresholds: alarmThresholdsSchema,
  enabled: z.boolean().optional(),
});

export type SystemAlarmRuleInput = z.infer<typeof systemAlarmRuleSchema>;
