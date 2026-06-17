import { z } from 'zod';

export const farmSchema = z.object({
  name: z.string().min(1, 'Çiftlik adı zorunlu'),
  cityId: z.string().min(1, 'İl seçimi zorunlu'),
  districtId: z.string().optional(),
});

export type FarmFormValues = z.infer<typeof farmSchema>;
