import type { FirmaProfile } from '@/features/firma-auth/types/firmaTypes';

/** Onboarding wizard'ında doldurulması zorunlu alanlar (eksikse firma wizard'a yönlenir) */
const REQUIRED_PROFILE_FIELDS: Array<keyof FirmaProfile> = [
  'taxNumber',
  'taxOffice',
  'cityId',
  'districtId',
];

export function isFirmaProfileIncomplete(firma: FirmaProfile): boolean {
  return REQUIRED_PROFILE_FIELDS.some((field) => !String(firma[field] ?? '').trim());
}
