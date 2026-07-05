import { z } from 'zod';
import i18n from '@/i18n';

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
  accountType: z.enum(['individual', 'corporate']),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

export const settingsSchema = z
  .object({
    firstName: z.string().min(1, { error: () => i18n.t('auth:validation.firstNameRequired') }),
    lastName: z.string().min(1, { error: () => i18n.t('auth:validation.lastNameRequired') }),
    phone: z.string().optional(),
    accountType: z.string().optional(),
    companyName: z.string().optional(),
    taxNumber: z.string().optional(),
    taxOffice: z.string().optional(),
    companyCountryCode: z.string().optional(),
    companyCityId: z.string().optional(),
    companyDistrictId: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.accountType === 'corporate') {
      if (!val.companyName?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['companyName'],
          message: i18n.t('farms:validation.companyNameRequired'),
        });
      }
      if (!val.taxNumber?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['taxNumber'],
          message: i18n.t('farms:validation.taxNumberRequired'),
        });
      }
      if (!val.taxOffice?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['taxOffice'],
          message: i18n.t('farms:validation.taxOfficeRequired'),
        });
      }
      if (!val.companyCountryCode?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['companyCountryCode'],
          message: i18n.t('farms:validation.countryRequired'),
        });
      }
      if (!val.companyCityId?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['companyCityId'],
          message: i18n.t('farms:validation.cityRequired'),
        });
      }
    }
  });

export type SettingsInput = z.infer<typeof settingsSchema>;
