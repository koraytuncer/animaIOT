import { z } from 'zod';

export const firmaSettingsSchema = z.object({
  name: z.string().optional(),
  phone: z.string().optional(),
  taxNumber: z.string().optional(),
  taxOffice: z.string().optional(),
  billingAddress: z.string().optional(),
  contactName: z.string().optional(),
  country: z.string().optional(),
  city: z.string().optional(),
  website: z.string().optional(),
  logoUrl: z.string().optional(),
  webhookUrl: z.string().optional(),
});

export type FirmaSettingsInput = z.infer<typeof firmaSettingsSchema>;
