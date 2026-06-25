import type { FirmaProfile } from '@/features/firma-auth/types/firmaTypes';

/** Kayıt sonrası Hesabım sayfasında doldurulması beklenen alanlar */
const REQUIRED_PROFILE_FIELDS: Array<keyof FirmaProfile> = [
  'taxNumber',
  'contactName',
  'billingAddress',
];

export function isFirmaProfileIncomplete(firma: FirmaProfile): boolean {
  return REQUIRED_PROFILE_FIELDS.some((field) => !String(firma[field] ?? '').trim());
}
