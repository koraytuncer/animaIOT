import { z } from 'zod';

export const farmSchema = z.object({
  name: z.string().min(1, 'Çiftlik adı zorunlu'),
  city: z.string().optional(),
});

export type FarmFormValues = z.infer<typeof farmSchema>;
