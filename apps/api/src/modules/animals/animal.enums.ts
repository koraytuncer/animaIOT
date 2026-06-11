export enum AnimalStatus {
  ACTIVE = 'active',
  SICK = 'sick',
  SOLD = 'sold',
  DEAD = 'dead',
}

export enum AnimalGender {
  FEMALE = 'female',
  MALE = 'male',
}

export const ANIMAL_GENDER_OPTIONS = [
  { code: AnimalGender.FEMALE, label: 'Dişi' },
  { code: AnimalGender.MALE, label: 'Erkek' },
] as const;
