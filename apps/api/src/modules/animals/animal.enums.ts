import {
  AnimalStatus,
  AnimalGender,
  ANIMAL_STATUS_VALUES,
  ANIMAL_GENDER_VALUES,
} from '@repo/types';

export { AnimalStatus, AnimalGender, ANIMAL_STATUS_VALUES, ANIMAL_GENDER_VALUES };

/** Taksonomi API yanıtı — backend i18n'siz sabit etiketler (istemci çevirir). */
export const ANIMAL_GENDER_OPTIONS = [
  { code: AnimalGender.Female, label: 'Dişi' },
  { code: AnimalGender.Male, label: 'Erkek' },
] as const;
