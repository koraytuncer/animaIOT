import { z } from 'zod';

export const animalStatuses = ['active', 'sick', 'sold', 'dead'] as const;

const taxonomyFields = {
  gender: z.string().min(1, 'Cinsiyet seçin'),
  animalType: z.string().min(1, 'Hayvan tipi seçin'),
  breed: z.string().min(1, 'Irk seçin'),
};

export const animalCreateSchema = z.object({
  earTag: z.string().min(1, 'Küpe no zorunlu'),
  name: z.string().optional(),
  ...taxonomyFields,
  birthDate: z.string().optional(),
  status: z.enum(animalStatuses).optional(),
});

export const animalUpdateSchema = z.object({
  earTag: z.string().min(1, 'Küpe no zorunlu'),
  name: z.string().optional(),
  ...taxonomyFields,
  birthDate: z.string().optional(),
  status: z.enum(animalStatuses).optional(),
});

export type AnimalCreateValues = z.infer<typeof animalCreateSchema>;
export type AnimalUpdateValues = z.infer<typeof animalUpdateSchema>;
