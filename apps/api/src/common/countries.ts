export interface Country {
  code: string;
  phoneCode: string;
  regionType: string;
  subregionType: string;
}

export const COUNTRIES: Country[] = [
  { code: 'TR', phoneCode: '+90', regionType: 'city', subregionType: 'district' },
  { code: 'AZ', phoneCode: '+994', regionType: 'city', subregionType: 'rayon' },
  { code: 'ES', phoneCode: '+34', regionType: 'community', subregionType: 'province' },
  { code: 'RU', phoneCode: '+7', regionType: 'oblast', subregionType: 'rayon' },
  { code: 'DE', phoneCode: '+49', regionType: 'state', subregionType: 'district' },
] as const;

export const COUNTRY_CODES = COUNTRIES.map((c) => c.code);
