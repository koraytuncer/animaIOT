import { tr } from 'date-fns/locale/tr';
import { enUS } from 'date-fns/locale/en-US';
import { az } from 'date-fns/locale/az';
import { es } from 'date-fns/locale/es';
import { ru } from 'date-fns/locale/ru';
import { de } from 'date-fns/locale/de';
import type { Locale } from 'date-fns';
import i18n from './index';

const LOCALE_MAP: Record<string, Locale> = {
  tr,
  en: enUS,
  az,
  es,
  ru,
  de,
};

/** Aktif i18n diline göre date-fns locale'i döndürür. */
export function getDateLocale(): Locale {
  const lang = i18n.resolvedLanguage ?? i18n.language ?? 'tr';
  return LOCALE_MAP[lang] ?? tr;
}
