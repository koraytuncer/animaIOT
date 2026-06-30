import { z } from 'zod';
import i18n from '@/core/i18n';

export const animalStatuses = ['active', 'sick', 'sold', 'dead'] as const;

const taxonomyFields = {
  gender: z.string().min(1, { error: () => i18n.t('animals:validation.genderRequired') }),
  animalType: z.string().min(1, { error: () => i18n.t('animals:validation.typeRequired') }),
  breed: z.string().min(1, { error: () => i18n.t('animals:validation.breedRequired') }),
};

export const animalCreateSchema = z.object({
  earTag: z.string().min(1, { error: () => i18n.t('animals:validation.earTagRequired') }),
  name: z.string().optional(),
  ...taxonomyFields,
  birthDate: z.string().optional(),
  status: z.enum(animalStatuses).optional(),
});

export const animalUpdateSchema = z.object({
  earTag: z.string().min(1, { error: () => i18n.t('animals:validation.earTagRequired') }),
  name: z.string().optional(),
  ...taxonomyFields,
  birthDate: z.string().optional(),
  status: z.enum(animalStatuses).optional(),
});

export type AnimalCreateValues = z.infer<typeof animalCreateSchema>;
export type AnimalUpdateValues = z.infer<typeof animalUpdateSchema>;
