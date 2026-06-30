import { z } from 'zod';
import i18n from '@/core/i18n';

const optionalUrl = z
  .url({ error: () => i18n.t('firma:settings.validation.invalidUrl') })
  .optional()
  .or(z.literal(''));

const PHONE_REGEX = /^[+0-9 ()-]{7,20}$/;

export const firmaSettingsSchema = z.object({
  name: z.string().optional(),
  phone: z
    .string()
    .regex(PHONE_REGEX, { error: () => i18n.t('firma:settings.validation.invalidPhone') })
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
  website: optionalUrl,
  logoUrl: optionalUrl,
  webhookUrl: optionalUrl,
});

export type FirmaSettingsInput = z.infer<typeof firmaSettingsSchema>;
