import { z } from 'zod';
import i18n from '@/core/i18n';

/**
 * Partner onboarding wizard'ı — bu alanlar doldurulmadan partner devam edemez.
 * Şehir/İlçe bireysel çiftlik ekranıyla aynı taksonomiyi (cityId/districtId) kullanır.
 */
export const partnerOnboardingSchema = z.object({
  taxNumber: z
    .string()
    .trim()
    .min(1, { error: () => i18n.t('partner:onboarding.validation.taxNumberRequired') }),
  taxOffice: z
    .string()
    .trim()
    .min(1, { error: () => i18n.t('partner:onboarding.validation.taxOfficeRequired') }),
  countryCode: z
    .string()
    .trim()
    .min(1, { error: () => i18n.t('farms:validation.countryRequired') }),
  cityId: z
    .string()
    .trim()
    .min(1, { error: () => i18n.t('farms:validation.cityRequired') }),
  districtId: z
    .string()
    .trim()
    .min(1, { error: () => i18n.t('partner:onboarding.validation.districtRequired') }),
});

export type PartnerOnboardingInput = z.infer<typeof partnerOnboardingSchema>;
