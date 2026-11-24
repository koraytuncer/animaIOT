import i18n, { type Resource } from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import type { UiTranslations } from '@repo/ui';
import trCommon from './locales/tr/common.json';
import {
  DEFAULT_NAMESPACE,
  FALLBACK_LANGUAGE,
  LANGUAGES,
  LANGUAGE_STORAGE_KEY,
  type LanguageCode,
} from './config';

type LocaleModule = { default: Record<string, unknown> };

// @repo/ui'nin beklediği anahtarlar common namespace'inde eksikse derleme hatası verir.
const uiContract: UiTranslations = trCommon;
void uiContract;

/**
 * Yedek dil (tr) ana pakete gömülür; diğer diller yalnızca seçildiklerinde indirilir.
 * Yeni bir dil ya da namespace eklemek için sadece locales/<dil>/<namespace>.json
 * oluşturmak yeterli — burada elle import gerekmez.
 * Not: glob desenleri sabit olmak zorunda; FALLBACK_LANGUAGE değişirse 'tr' de güncellenmeli.
 */
const fallbackModules = import.meta.glob<LocaleModule>('./locales/tr/*.json', { eager: true });
const lazyModules = import.meta.glob<LocaleModule>([
  './locales/**/*.json',
  '!./locales/tr/*.json',
]);

const LOCALE_PATH = /\.\/locales\/([^/]+)\/([^/]+)\.json$/;

const resources: Resource = { [FALLBACK_LANGUAGE]: {} };
for (const path in fallbackModules) {
  const match = path.match(LOCALE_PATH);
  if (!match) continue;
  resources[FALLBACK_LANGUAGE][match[2]] = fallbackModules[path].default;
}

const loadedLanguages = new Set<string>([FALLBACK_LANGUAGE]);

/** 'en-US' gibi bölgesel kodu desteklenen dil koduna indirger. */
function toSupportedLanguage(language: string | undefined): LanguageCode {
  const base = language?.toLowerCase().split('-')[0];
  return LANGUAGES.find((l) => l.code === base)?.code ?? FALLBACK_LANGUAGE;
}

async function loadLanguage(language: LanguageCode): Promise<void> {
  if (loadedLanguages.has(language)) return;
  const entries = Object.entries(lazyModules).filter(
    ([path]) => path.match(LOCALE_PATH)?.[1] === language,
  );
  const bundles = await Promise.all(entries.map(([, load]) => load()));
  entries.forEach(([path], index) => {
    const namespace = path.match(LOCALE_PATH)![2];
    i18n.addResourceBundle(language, namespace, bundles[index].default, true, true);
  });
  loadedLanguages.add(language);
}

/** Dil paketini (gerekirse) indirip aktif dili değiştirir. `i18n.changeLanguage` yerine bunu kullanın. */
export async function setLanguage(language: string): Promise<void> {
  const code = toSupportedLanguage(language);
  try {
    await loadLanguage(code);
  } catch {
    // Paket indirilemediyse mevcut dilde kal.
    return;
  }
  await i18n.changeLanguage(code);
}

i18n.on('languageChanged', (language) => {
  // Ekran okuyucu ve tarayıcı çevirisi doğru dili görsün.
  document.documentElement.lang = toSupportedLanguage(language);
});

/** i18n başlatılıp algılanan dilin paketi yüklendiğinde çözülür — ilk render bunu bekler. */
export const i18nReady: Promise<void> = i18n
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
  })
  .then(() => setLanguage(i18n.language));

export default i18n;
