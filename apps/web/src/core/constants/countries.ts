export interface Country {
  code: string;
  flag: string;
  phoneCode: string;
  regionType: string;
  subregionType: string;
}

export const COUNTRIES: Country[] = [
  { code: 'TR', flag: '/flags/tr.svg', phoneCode: '+90', regionType: 'city', subregionType: 'district' },
  { code: 'AZ', flag: '/flags/az.svg', phoneCode: '+994', regionType: 'city', subregionType: 'rayon' },
  { code: 'ES', flag: '/flags/es.svg', phoneCode: '+34', regionType: 'community', subregionType: 'province' },
  { code: 'RU', flag: '/flags/ru.svg', phoneCode: '+7', regionType: 'oblast', subregionType: 'rayon' },
  { code: 'DE', flag: '/flags/de.svg', phoneCode: '+49', regionType: 'state', subregionType: 'district' },
] as const;

export const COUNTRY_CODES = COUNTRIES.map((c) => c.code);

export function getCountryByCode(code: string): Country | undefined {
  return COUNTRIES.find((c) => c.code === code);
}
