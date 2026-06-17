import i18n, { type Resource } from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import {
  DEFAULT_NAMESPACE,
  FALLBACK_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
} from './config';

/**
 * Tüm çeviri dosyalarını otomatik toplar. Yeni bir dil ya da namespace
 * eklemek için sadece locales/<dil>/<namespace>.json oluşturmak yeterli —
 * burada elle import gerekmez.
 */
const modules = import.meta.glob<{ default: Record<string, unknown> }>(
  './locales/**/*.json',
  { eager: true },
);

const resources: Resource = {};

for (const path in modules) {
  // path örn: ./locales/tr/common.json
  const match = path.match(/\.\/locales\/([^/]+)\/([^/]+)\.json$/);
  if (!match) continue;
  const [, lang, namespace] = match;
  resources[lang] ??= {};
  resources[lang][namespace] = modules[path].default;
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: FALLBACK_LANGUAGE,
    defaultNS: DEFAULT_NAMESPACE,
    interpolation: {
      escapeValue: false, // React zaten XSS'e karşı escape ediyor
    },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ['localStorage'],
    },
  });

export default i18n;
