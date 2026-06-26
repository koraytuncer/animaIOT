import { z } from 'zod';

export const systemSettingsSchema = z.object({
  defaultIntervalSec: z.number().min(60, 'En az 60 saniye olmali'),
  alarmThresholds: z.object({
    temperatureMin: z.number(),
    temperatureMax: z.number(),
    humidityMin: z.number().min(0).max(100),
    humidityMax: z.number().min(0).max(100),
    batteryMin: z.number().min(0).max(100),
  }),
  maintenanceMode: z.boolean(),
  maxDevicesPerFirm: z.number().min(1),
  sessionTimeoutMinutes: z.number().min(5),
});

export type SystemSettingsInput = z.infer<typeof systemSettingsSchema>;

export const smtpSettingsSchema = z.object({
  host: z.string().min(1, 'SMTP sunucu adresi zorunlu'),
  port: z.number().min(1).max(65535),
  secure: z.boolean(),
  user: z.string().min(1, 'Kullanici adi zorunlu'),
  password: z.string().optional(),
  fromAddress: z.string().email('Gecerli bir e-posta girin'),
  fromName: z.string().min(1, 'Gonderici adi zorunlu'),
});

export type SmtpSettingsInput = z.infer<typeof smtpSettingsSchema>;
