import { z } from 'zod';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@repo/types';
import i18n from '@/i18n';

export const loginSchema = z.object({
  email: z.email({ error: () => i18n.t('auth:validation.validEmail') }),
  password: z.string().min(1, { error: () => i18n.t('auth:validation.passwordRequired') }),
});

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, { error: () => i18n.t('auth:validation.firstNameRequired') }),
  lastName: z.string().trim().min(1, { error: () => i18n.t('auth:validation.lastNameRequired') }),
  email: z.email({ error: () => i18n.t('auth:validation.validEmail') }),
  phone: z.string().optional(),
  // Backend kayıt kuralıyla aynı: en az 8 karakter.
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, { error: () => i18n.t('auth:validation.minPassword') })
    .max(PASSWORD_MAX_LENGTH, { error: () => i18n.t('auth:validation.maxPassword') }),
  country: z.string().optional(),
  language: z.string().optional(),
  accountType: z.enum(['individual', 'corporate']),
});

/** "Şifremi unuttum" — yalnızca e-posta. */
export const forgotPasswordSchema = z.object({
  email: z.email({ error: () => i18n.t('auth:validation.validEmail') }),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordFormInput = z.infer<typeof forgotPasswordSchema>;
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

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, { error: () => i18n.t('auth:changePassword.currentRequired') }),
    newPassword: z
      .string()
      .min(PASSWORD_MIN_LENGTH, {
        error: () => i18n.t('auth:changePassword.minLength', { count: PASSWORD_MIN_LENGTH }),
      })
      .max(PASSWORD_MAX_LENGTH, {
        error: () => i18n.t('auth:changePassword.maxLength', { count: PASSWORD_MAX_LENGTH }),
      }),
    confirmPassword: z.string(),
  })
  .superRefine((val, ctx) => {
    if (val.newPassword !== val.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: i18n.t('auth:changePassword.mismatch'),
      });
    }
    if (val.newPassword && val.newPassword === val.currentPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['newPassword'],
        message: i18n.t('auth:changePassword.sameAsCurrent'),
      });
    }
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
