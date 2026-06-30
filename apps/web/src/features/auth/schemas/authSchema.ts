import { z } from 'zod';
import i18n from '@/core/i18n';

export const loginSchema = z.object({
  email: z.email({ error: () => i18n.t('auth:validation.validEmail') }),
  password: z.string().min(1, { error: () => i18n.t('auth:validation.passwordRequired') }),
});

export const registerSchema = z.object({
  firstName: z.string().min(1, { error: () => i18n.t('auth:validation.firstNameRequired') }),
  lastName: z.string().min(1, { error: () => i18n.t('auth:validation.lastNameRequired') }),
  email: z.email({ error: () => i18n.t('auth:validation.validEmail') }),
  phone: z.string().optional(),
  password: z.string().min(6, { error: () => i18n.t('auth:validation.minPassword') }),
  country: z.string().optional(),
  language: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
