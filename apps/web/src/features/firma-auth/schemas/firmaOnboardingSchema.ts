import { z } from 'zod';
import i18n from '@/core/i18n';

/**
 * Firma onboarding wizard'ı — bu alanlar doldurulmadan firma devam edemez.
 * Şehir/İlçe bireysel çiftlik ekranıyla aynı taksonomiyi (cityId/districtId) kullanır.
 */
export const firmaOnboardingSchema = z.object({
  taxNumber: z
    .string()
    .min(1, { error: () => i18n.t('firma:onboarding.validation.taxNumberRequired') }),
  taxOffice: z
    .string()
    .min(1, { error: () => i18n.t('firma:onboarding.validation.taxOfficeRequired') }),
  countryCode: z
    .string()
    .min(1, { error: () => i18n.t('farms:validation.countryRequired') }),
  cityId: z
    .string()
    .min(1, { error: () => i18n.t('farms:validation.cityRequired') }),
  districtId: z
    .string()
    .min(1, { error: () => i18n.t('firma:onboarding.validation.districtRequired') }),
});

export type FirmaOnboardingInput = z.infer<typeof firmaOnboardingSchema>;
