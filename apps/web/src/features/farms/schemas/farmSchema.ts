import { z } from 'zod';
import i18n from '@/core/i18n';

export const farmSchema = z.object({
  name: z.string().trim().min(1, { error: () => i18n.t('farms:validation.nameRequired') }),
  countryCode: z.string().trim().min(1, { error: () => i18n.t('farms:validation.countryRequired') }),
  cityId: z.string().trim().min(1, { error: () => i18n.t('farms:validation.cityRequired') }),
  districtId: z.string().optional(),
});

export type FarmFormValues = z.infer<typeof farmSchema>;
