/**
 * Uygulama dil yapılandırması — tek kaynak.
 * Yeni dil eklemek için: LANGUAGES'a ekle + locales/<kod>/ altına çeviri dosyaları koy.
 */

export const LANGUAGES = [
  // flag: public/flags/ altındaki bayrak görseli yolu
  { code: 'tr', label: 'Türkçe', flag: '/flags/tr.svg' },
  { code: 'en', label: 'English', flag: '/flags/en.svg' },
  { code: 'az', label: 'Azərbaycan', flag: '/flags/az.svg' },
  { code: 'es', label: 'Español', flag: '/flags/es.svg' },
  { code: 'ru', label: 'Русский', flag: '/flags/ru.svg' },
  { code: 'de', label: 'Deutsch', flag: '/flags/de.svg' },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

export const DEFAULT_LANGUAGE: LanguageCode = 'tr';
export const FALLBACK_LANGUAGE: LanguageCode = 'tr';

/** localStorage'da seçili dilin saklandığı anahtar. */
export const LANGUAGE_STORAGE_KEY = 'animaiot-language';

/**
 * Çeviri namespace'leri — her özellik kendi dosyasında.
 * Yeni namespace eklerken locales/<dil>/<namespace>.json oluştur ve buraya ekle.
 */
export const NAMESPACES = [
  'common',
  'auth',
  'farms',
  'animals',
  'devices',
  'dashboard',
  'partner',
  'tickets',
] as const;

export const DEFAULT_NAMESPACE = 'common';

export type Namespace = (typeof NAMESPACES)[number];
