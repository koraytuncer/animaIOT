import type { FC } from 'react';
import type { SvgProps } from 'react-native-svg';
import AzFlag from '@/assets/flags/az.svg';
import DeFlag from '@/assets/flags/de.svg';
import EsFlag from '@/assets/flags/es.svg';
import RuFlag from '@/assets/flags/ru.svg';
import TrFlag from '@/assets/flags/tr.svg';

/**
 * Kayıt formunda telefon kodu ve ülke seçimi için ülke listesi.
 * Web'deki apps/web/src/core/constants/countries.ts karşılığı — bayraklar web ile
 * aynı SVG dosyalarından (react-native-svg-transformer ile bileşen olarak) gelir.
 */
export interface Country {
  code: string;
  Flag: FC<SvgProps>;
  phoneCode: string;
}

export const COUNTRIES: Country[] = [
  { code: 'TR', Flag: TrFlag, phoneCode: '+90' },
  { code: 'AZ', Flag: AzFlag, phoneCode: '+994' },
  { code: 'ES', Flag: EsFlag, phoneCode: '+34' },
  { code: 'RU', Flag: RuFlag, phoneCode: '+7' },
  { code: 'DE', Flag: DeFlag, phoneCode: '+49' },
];

export function getCountryByCode(code: string): Country | undefined {
  return COUNTRIES.find((c) => c.code === code);
}
