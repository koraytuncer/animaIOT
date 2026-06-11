import { z } from 'zod';

export const animalSchema = z.object({
  farmId: z.string().min(1, 'Çiftlik seçin'),
  earTag: z.string().min(1, 'Küpe no zorunlu'),
  name: z.string().optional(),
  species: z.string().optional(),
  breed: z.string().optional(),
});

export type AnimalFormValues = z.infer<typeof animalSchema>;
