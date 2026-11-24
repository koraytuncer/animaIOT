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
import { seedPartnersAdmin } from './scripts/20260625120000-seed-partners-admin';
import { dropPartnerSector } from './scripts/20260625130000-drop-partner-sector';
import { deviceConfigFirmwareRefactor } from './scripts/20260629120000-device-config-firmware-refactor';
import { iotPlatformHardening } from './scripts/20260630120000-iot-platform-hardening';
import { migrateAlarmThresholds } from './scripts/20260701120000-migrate-alarm-thresholds';
import { remapAlarmThresholds } from './scripts/20260702120000-remap-alarm-thresholds';
import { fixMissingAdminRole } from './scripts/20260704120000-fix-missing-admin-role';
import { dropDeadCollections } from './scripts/20260704130000-drop-dead-collections';
import { addPerformanceIndexes } from './scripts/20260704140000-add-performance-indexes';
import { softDeleteIndexes } from './scripts/20260704150000-soft-delete-indexes';
import { telemetryTimeseries } from './scripts/20260704160000-telemetry-timeseries';
import { alarmRulePartnerScopeIndex } from './scripts/20260704170000-alarm-rule-partner-scope-index';
import { collapseForceOtaPolicy } from './scripts/20260704180000-collapse-force-ota-policy';
import { renameFirmaToPartner } from './scripts/20260705120000-rename-firma-to-partner';
import { hashPartnerApiKeys } from './scripts/20260707120000-hash-partner-api-keys';
import { encryptPartnerWebhookSecrets } from './scripts/20260707130000-encrypt-partner-webhook-secrets';
import { hashDeviceSecrets } from './scripts/20260707140000-hash-device-secrets';
import { encryptAdminWebhookSecrets } from './scripts/20260707150000-encrypt-admin-webhook-secrets';
import { seedDemoDeviceSecrets } from './scripts/20260707160000-seed-demo-device-secrets';
import { seedDevicePairingCodes } from './scripts/20260707170000-seed-device-pairing-codes';
import { normalizeFarmUserId } from './scripts/20260707180000-normalize-farm-userid';
import { normalizeAnimalFarmId } from './scripts/20260707190000-normalize-animal-farmid';
import { normalizeDeviceFarmId } from './scripts/20260707200000-normalize-device-farmid';
import { securityHardeningIndexes } from './scripts/20261124120000-security-hardening-indexes';
import { iotPipelineHardening } from './scripts/20261124130000-iot-pipeline-hardening';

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
  seedPartnersAdmin,
  dropPartnerSector,
  deviceConfigFirmwareRefactor,
  iotPlatformHardening,
  migrateAlarmThresholds,
  remapAlarmThresholds,
  fixMissingAdminRole,
  dropDeadCollections,
  addPerformanceIndexes,
  softDeleteIndexes,
  telemetryTimeseries,
  alarmRulePartnerScopeIndex,
  collapseForceOtaPolicy,
  renameFirmaToPartner,
  hashPartnerApiKeys,
  encryptPartnerWebhookSecrets,
  hashDeviceSecrets,
  encryptAdminWebhookSecrets,
  seedDemoDeviceSecrets,
  seedDevicePairingCodes,
  normalizeFarmUserId,
  normalizeAnimalFarmId,
  normalizeDeviceFarmId,
  securityHardeningIndexes,
  iotPipelineHardening,
];

