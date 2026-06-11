import type { Migration } from './runner';
import { seedAnimalTypes } from './scripts/20260611200000-seed-animal-types';
import { dropAnimalGenders } from './scripts/20260611210000-drop-animal-genders';
import { deviceFarmBackfill } from './scripts/20260612090000-device-farm-backfill';
import { uniqueAnimalEarTag } from './scripts/20260612090100-unique-animal-eartag';

/** Sıralı migration listesi — yeni migration en alta eklenir */
export const migrations: Migration[] = [
  seedAnimalTypes,
  dropAnimalGenders,
  deviceFarmBackfill,
  uniqueAnimalEarTag,
];
