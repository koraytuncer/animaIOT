import { z } from 'zod';
import i18n from '@/core/i18n';

const PHONE_REGEX = /^[+0-9 ()-]{7,20}$/;

/** Boş string'e izin verir; doluysa http(s):// ile başlayan geçerli bir URL olmalı.
 *  Not: new URL() "https:/x" gibi eksik slash'ları sessizce düzelttiği için prefix ayrıca kontrol edilir. */
function isEmptyOrValidUrl(value: string) {
  if (!value.trim()) return true;
  if (!/^https?:\/\//.test(value)) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

export const partnerSettingsSchema = z.object({
  name: z.string().optional(),
  phone: z
    .string()
    .regex(PHONE_REGEX, { error: () => i18n.t('partner:settings.validation.invalidPhone') })
    .optional()
    .or(z.literal('')),
  taxNumber: z.string().optional(),
  taxOffice: z.string().optional(),
  billingAddress: z.string().optional(),
  contactName: z.string().optional(),
  country: z.string().optional(),
  countryCode: z.string().optional(),
  cityId: z.string().optional(),
  districtId: z.string().optional(),
  city: z.string().optional(),
  webhookUrl: z
    .string()
    .refine(isEmptyOrValidUrl, {
      error: () => i18n.t('partner:settings.validation.invalidUrl'),
    })
    .optional(),
});

export type PartnerSettingsInput = z.infer<typeof partnerSettingsSchema>;
