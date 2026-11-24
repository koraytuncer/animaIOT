import { z } from 'zod';

export const systemSettingsSchema = z.object({
  maxDevicesPerPartner: z.number().min(1),
  sessionTimeoutMinutes: z.number().min(5),
});

export type SystemSettingsInput = z.infer<typeof systemSettingsSchema>;

export const smtpSettingsSchema = z.object({
  host: z.string().trim().min(1, 'SMTP sunucu adresi zorunlu'),
  port: z.number().min(1).max(65535),
  secure: z.boolean(),
  user: z.string().trim().min(1, 'Kullanici adi zorunlu'),
  password: z.string().optional(),
  fromAddress: z.email('Gecerli bir e-posta girin'),
  fromName: z.string().trim().min(1, 'Gonderici adi zorunlu'),
});

export type SmtpSettingsInput = z.infer<typeof smtpSettingsSchema>;
