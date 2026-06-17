import i18n from '@/core/i18n';

interface PageMetaEntry {
  readonly title: string;
  readonly description: string;
}

interface PageMetaMap {
  readonly farms: PageMetaEntry;
  readonly animals: PageMetaEntry;
  readonly devices: PageMetaEntry;
}

/**
 * Sayfa başlık ve açıklamalarını i18n üzerinden döndürür.
 * Her erişimde güncel dil değerini okur.
 */
export const PAGE_META: PageMetaMap = Object.defineProperties(
  {} as PageMetaMap,
  {
    farms: {
      get: () => ({
        title: i18n.t('farms:title'),
        description: i18n.t('farms:description'),
      }),
      enumerable: true,
    },
    animals: {
      get: () => ({
        title: i18n.t('animals:title'),
        description: i18n.t('animals:description'),
      }),
      enumerable: true,
    },
    devices: {
      get: () => ({
        title: i18n.t('devices:title'),
        description: i18n.t('devices:description'),
      }),
      enumerable: true,
    },
  },
);
