import { z } from 'zod';

export const accountSchema = z.object({
  firstName: z.string().min(1, 'Ad zorunlu'),
  lastName: z.string().min(1, 'Soyad zorunlu'),
  phone: z.string().optional(),
});

export type AccountInput = z.infer<typeof accountSchema>;
