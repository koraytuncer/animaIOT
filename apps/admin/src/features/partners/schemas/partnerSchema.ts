import { z } from 'zod';
import {
  DEVICE_PROTOCOL_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  FIRMWARE_MODE_VALUES,
} from '@repo/types';

export const partnerSettingsSchema = z.object({
  webhookUrl: z.string().url('Geçerli bir URL girin').optional().or(z.literal('')),
  status: z.enum(['pending', 'active', 'suspended']).optional(),
});

export type PartnerSettingsInput = z.infer<typeof partnerSettingsSchema>;

// Admin partner oluşturma — partner adı + yetkili kişi + geçici giriş bilgileri
export const partnerCreateSchema = z.object({
  name: z.string().min(1, 'Partner adı zorunlu'),
  contactFirstName: z.string().min(1, 'Yetkili adı zorunlu'),
  contactLastName: z.string().min(1, 'Yetkili soyadı zorunlu'),
  email: z.string().email('Geçerli bir e-posta girin'),
  phone: z.string().min(1, 'Telefon zorunlu'),
  password: z.string().min(8, 'Şifre en az 8 karakter olmalı'),
});

export type PartnerCreateInput = z.infer<typeof partnerCreateSchema>;

// Düzenleme — oluşturma ile aynı, geçici şifre alanı yok
export const partnerEditSchema = partnerCreateSchema.omit({ password: true });

export type PartnerEditInput = z.infer<typeof partnerEditSchema>;

export const partnerConfigSchema = z.object({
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

export type PartnerConfigInput = z.infer<typeof partnerConfigSchema>;
