import { z } from 'zod';
import {
  DEVICE_PROTOCOL_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  FIRMWARE_MODE_VALUES,
} from '@repo/types';

export const firmSettingsSchema = z.object({
  webhookUrl: z.string().url('Geçerli bir URL girin').optional().or(z.literal('')),
  status: z.enum(['pending', 'active', 'suspended']).optional(),
});

export type FirmSettingsInput = z.infer<typeof firmSettingsSchema>;

// Admin partner oluşturma — partner adı + yetkili kişi + geçici giriş bilgileri
export const firmCreateSchema = z.object({
  name: z.string().min(1, 'Partner adı zorunlu'),
  contactFirstName: z.string().min(1, 'Yetkili adı zorunlu'),
  contactLastName: z.string().min(1, 'Yetkili soyadı zorunlu'),
  email: z.string().email('Geçerli bir e-posta girin'),
  phone: z.string().min(1, 'Telefon zorunlu'),
  password: z.string().min(8, 'Şifre en az 8 karakter olmalı'),
});

export type FirmCreateInput = z.infer<typeof firmCreateSchema>;

// Düzenleme — oluşturma ile aynı, geçici şifre alanı yok
export const firmEditSchema = firmCreateSchema.omit({ password: true });

export type FirmEditInput = z.infer<typeof firmEditSchema>;

export const firmConfigSchema = z.object({
  protocol: z.enum(DEVICE_PROTOCOL_VALUES as [string, ...string[]]).optional(),
  targetType: z.enum(DEVICE_TARGET_TYPE_VALUES as [string, ...string[]]).optional(),
  targetEndpoint: z.string().optional(),
  firmwareMode: z.enum(FIRMWARE_MODE_VALUES as [string, ...string[]]).optional(),
  intervalSec: z.number().min(60, 'En az 60 saniye olmalı').optional(),
  lora: z
    .object({
      gateway: z.string().optional(),
      frequency: z.number().optional(),
      spreadingFactor: z.number().optional(),
    })
    .optional(),
});

export type FirmConfigInput = z.infer<typeof firmConfigSchema>;
