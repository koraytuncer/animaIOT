import { z } from 'zod';

export const farmSchema = z.object({
  name: z.string().min(1, 'Çiftlik adı zorunlu'),
  cityCode: z.string().min(1, 'İl seçimi zorunlu'),
  districtCode: z.string().optional(),
});

export type FarmFormValues = z.infer<typeof farmSchema>;
