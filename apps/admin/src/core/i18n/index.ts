import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

/**
 * @repo/ui bileşenleri (TableRowActions vb.) react-i18next bekler.
 * Admin paneli sabit Türkçe; yalnızca paylaşılan UI anahtarları yüklenir.
 */
const resources = {
  tr: {
    translation: {
      actions: {
        save: 'Kaydet',
        cancel: 'İptal',
        delete: 'Sil',
        edit: 'Düzenle',
        detail: 'Detay',
        assign: 'Ata',
        unassign: 'Kaldır',
        confirm: 'Onayla',
        dismiss: 'İptal',
        cancel: 'İptal',
      },
      tooltip: {
        detail: 'Detay sayfasını aç',
        edit: 'Kaydı düzenle',
        delete: 'Kaydı sil',
        assign: 'Firmaya cihaz ata',
        unassign: 'Cihaz atamasını kaldır',
      },
    },
  },
};

void i18n.use(initReactI18next).init({
  resources,
  lng: 'tr',
  fallbackLng: 'tr',
  interpolation: { escapeValue: false },
});

export default i18n;
