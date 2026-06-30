import { z } from 'zod';
import i18n from '@/core/i18n';

export const firmaLoginSchema = z.object({
  email: z.email({ error: () => i18n.t('firma:auth.validation.validEmail') }),
  password: z.string().min(1, { error: () => i18n.t('firma:auth.validation.passwordRequired') }),
});

export const firmaRegisterSchema = z.object({
  name: z.string().min(1, { error: () => i18n.t('firma:auth.validation.nameRequired') }),
  email: z.email({ error: () => i18n.t('firma:auth.validation.validEmail') }),
  phone: z.string().min(1, { error: () => i18n.t('firma:auth.validation.phoneRequired') }),
  password: z.string().min(6, { error: () => i18n.t('firma:auth.validation.minPassword') }),
});

export type FirmaLoginInput = z.infer<typeof firmaLoginSchema>;
export type FirmaRegisterInput = z.infer<typeof firmaRegisterSchema>;
