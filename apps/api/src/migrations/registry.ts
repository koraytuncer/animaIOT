import type { Migration } from './runner';
import { seedAnimalTypes } from './scripts/20260611200000-seed-animal-types';
import { dropAnimalGenders } from './scripts/20260611210000-drop-animal-genders';
import { deviceFarmBackfill } from './scripts/20260612090000-device-farm-backfill';
import { uniqueAnimalEarTag } from './scripts/20260612090100-unique-animal-eartag';
import { seedCities } from './scripts/20260617100000-seed-cities';
import { migrateFarmLocationCodes } from './scripts/20260617110000-farm-location-codes';
import { addDistrictIds } from './scripts/20260617115000-add-district-ids';
import { farmLocationToObjectId } from './scripts/20260617120000-farm-location-to-objectid';
import { seedMultiCountryCities } from './scripts/20260618100000-seed-multi-country-cities';
import { updateAnimalBreeds } from './scripts/20260618110000-update-animal-breeds';
import { seedFirmsAdmin } from './scripts/20260625120000-seed-firms-admin';
import { dropFirmaSector } from './scripts/20260625130000-drop-firma-sector';
import { deviceConfigFirmwareRefactor } from './scripts/20260629120000-device-config-firmware-refactor';
import { iotPlatformHardening } from './scripts/20260630120000-iot-platform-hardening';
import { migrateAlarmThresholds } from './scripts/20260701120000-migrate-alarm-thresholds';
import { remapAlarmThresholds } from './scripts/20260702120000-remap-alarm-thresholds';

/** Sıralı migration listesi — yeni migration en alta eklenir */
export const migrations: Migration[] = [
  seedAnimalTypes,
  dropAnimalGenders,
  deviceFarmBackfill,
  uniqueAnimalEarTag,
  seedCities,
  migrateFarmLocationCodes,
  addDistrictIds,
  farmLocationToObjectId,
  seedMultiCountryCities,
  updateAnimalBreeds,
  seedFirmsAdmin,
  dropFirmaSector,
  deviceConfigFirmwareRefactor,
  iotPlatformHardening,
  migrateAlarmThresholds,
  remapAlarmThresholds,
];
