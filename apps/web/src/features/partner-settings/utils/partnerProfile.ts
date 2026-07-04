import type { PartnerProfile } from '@/features/partner-auth/types/partnerTypes';

/** Onboarding wizard'ında doldurulması zorunlu alanlar (eksikse partner wizard'a yönlenir) */
const REQUIRED_PROFILE_FIELDS: Array<keyof PartnerProfile> = [
  'taxNumber',
  'taxOffice',
  'cityId',
  'districtId',
];

export function isPartnerProfileIncomplete(partner: PartnerProfile): boolean {
  return REQUIRED_PROFILE_FIELDS.some((field) => !String(partner[field] ?? '').trim());
}
