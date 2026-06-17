import 'i18next';
import type common from './locales/tr/common.json';

/**
 * t() çağrılarında anahtar autocomplete'i ve hatalı anahtar kontrolü sağlar.
 * Yeni namespace eklerken: JSON'u import edip aşağıdaki resources'a ekle.
 */
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: {
      common: typeof common;
    };
  }
}
