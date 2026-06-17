import 'i18next';

/**
 * i18next tip genişletmesi.
 * returnNull ve returnObjects kapatılarak t() her zaman string döner.
 * Strict key checking kapalı — namespace bazlı çalışma sırasında
 * gereksiz tip hatalarını önler. Yanlış key kullanımı runtime'da
 * fallback göstererek kendini belli eder.
 */
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    returnNull: false;
    returnObjects: false;
  }
}
