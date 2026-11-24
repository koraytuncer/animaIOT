import { z } from 'zod';
import i18n from '@/core/i18n';
import { ANIMAL_STATUS_VALUES } from '@repo/types';

const taxonomyFields = {
  gender: z.string().trim().min(1, { error: () => i18n.t('animals:validation.genderRequired') }),
  animalType: z.string().trim().min(1, { error: () => i18n.t('animals:validation.typeRequired') }),
  breed: z.string().trim().min(1, { error: () => i18n.t('animals:validation.breedRequired') }),
};

export const animalCreateSchema = z.object({
  earTag: z.string().trim().min(1, { error: () => i18n.t('animals:validation.earTagRequired') }),
  name: z.string().optional(),
  ...taxonomyFields,
  birthDate: z.string().optional(),
  status: z.enum(ANIMAL_STATUS_VALUES).optional(),
});

export const animalUpdateSchema = z.object({
  earTag: z.string().trim().min(1, { error: () => i18n.t('animals:validation.earTagRequired') }),
  name: z.string().optional(),
  ...taxonomyFields,
  birthDate: z.string().optional(),
  status: z.enum(ANIMAL_STATUS_VALUES).optional(),
});

export type AnimalCreateValues = z.infer<typeof animalCreateSchema>;
export type AnimalUpdateValues = z.infer<typeof animalUpdateSchema>;
