import { useTranslation } from 'react-i18next';
import i18n from './index';
import { LANGUAGES, type LanguageCode } from './config';

/** Aktif dil + dil değiştirme — ayarlar ve dil seçici buradan beslenir. */
export function useLanguage() {
  const { i18n: i18nInstance } = useTranslation();
  const current = (i18nInstance.resolvedLanguage ?? i18nInstance.language) as LanguageCode;

  return {
    current,
    languages: LANGUAGES,
    changeLanguage: (code: LanguageCode) => i18nInstance.changeLanguage(code),
    currentLabel: i18n.t(`language.${current}`, { ns: 'common' }),
  };
}
