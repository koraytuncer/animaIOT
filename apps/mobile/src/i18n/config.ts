/**
 * Uygulama dil yapılandırması — tek kaynak.
 * Yeni dil eklemek için: LANGUAGES'a ekle + locales/<kod>/ altına çeviri dosyaları koy.
 */

export const LANGUAGES = [
  { code: 'tr', label: 'Türkçe' },
  { code: 'en', label: 'English' },
  { code: 'az', label: 'Azərbaycan' },
  { code: 'es', label: 'Español' },
  { code: 'ru', label: 'Русский' },
  { code: 'de', label: 'Deutsch' },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

/**
 * İlk açılışta cihaz dili kullanılır (bkz. index.ts); desteklenmeyen cihaz dilinde ve
 * eksik çeviri anahtarında İngilizce'ye düşülür.
 */
export const FALLBACK_LANGUAGE: LanguageCode = 'en';

/** AsyncStorage'da seçili dilin saklandığı anahtar. */
export const LANGUAGE_STORAGE_KEY = 'animaiot-language';

/**
 * Çeviri namespace'leri — her özellik kendi dosyasında.
 * Mobile'da partner/tickets namespace'leri yok (partner girişi mobilde desteklenmiyor).
 */
export const NAMESPACES = ['common', 'auth', 'farms', 'animals', 'devices', 'dashboard'] as const;

export const DEFAULT_NAMESPACE = 'common';

export type Namespace = (typeof NAMESPACES)[number];
