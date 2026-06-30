import { z } from 'zod';
import i18n from '@/core/i18n';

export const firmaLoginSchema = z.object({
  email: z.email({ error: () => i18n.t('firma:auth.validation.validEmail') }),
  password: z.string().min(1, { error: () => i18n.t('firma:auth.validation.passwordRequired') }),
});

export type FirmaLoginInput = z.infer<typeof firmaLoginSchema>;
