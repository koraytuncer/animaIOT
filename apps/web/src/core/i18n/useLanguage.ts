import { useTranslation } from 'react-i18next';
import { LANGUAGES, type LanguageCode } from './config';

/** Aktif dil + dil değiştirme — UI'da dil seçici buradan beslenir. */
export function useLanguage() {
  const { i18n } = useTranslation();
  const current = (i18n.resolvedLanguage ?? i18n.language) as LanguageCode;

  return {
    current,
    languages: LANGUAGES,
    changeLanguage: (code: LanguageCode) => i18n.changeLanguage(code),
  };
}
