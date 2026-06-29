import { z } from 'zod';
import { ADMIN_ROLE_VALUES } from '@repo/types';

export const adminUserCreateSchema = z.object({
  firstName: z.string().min(1, 'Ad zorunlu'),
  lastName: z.string().min(1, 'Soyad zorunlu'),
  email: z.string().email('Gecerli bir e-posta girin'),
  phone: z.string().optional(),
  role: z.enum(ADMIN_ROLE_VALUES as [string, ...string[]]),
  password: z.string().min(8, 'Sifre en az 8 karakter olmali'),
});

export type AdminUserCreateInput = z.infer<typeof adminUserCreateSchema>;

/** Duzenleme formu — sifre alani yok */
export const adminUserEditSchema = adminUserCreateSchema.omit({ password: true });

export type AdminUserEditInput = z.infer<typeof adminUserEditSchema>;

export const adminUserUpdateSchema = adminUserEditSchema.partial();

export type AdminUserUpdateInput = z.infer<typeof adminUserUpdateSchema>;
