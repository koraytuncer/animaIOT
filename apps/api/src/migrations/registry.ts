import type { Migration } from './runner';
import { seedAnimalTypes } from './scripts/20260611200000-seed-animal-types';
import { dropAnimalGenders } from './scripts/20260611210000-drop-animal-genders';

/** Sıralı migration listesi — yeni migration en alta eklenir */
export const migrations: Migration[] = [seedAnimalTypes, dropAnimalGenders];
