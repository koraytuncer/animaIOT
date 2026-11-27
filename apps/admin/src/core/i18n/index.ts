import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { UiTranslations } from '@repo/ui';

/**
 * @repo/ui bileşenleri (DataTable, TableRowActions, PasswordInput, Sidebar vb.) react-i18next bekler.
 * Admin paneli sabit Türkçe; yalnızca paylaşılan UI anahtarları yüklenir.
 * `UiTranslations` tipi eksik anahtarı derleme hatasına çevirir (arayüzde ham key görünmez).
 */
const translation: UiTranslations = {
  actions: {
    cancel: 'İptal',
    delete: 'Sil',
    edit: 'Düzenle',
    detail: 'Detay',
    assign: 'Ata',
    unassign: 'Kaldır',
    confirm: 'Onayla',
    dismiss: 'İptal',
    retry: 'Tekrar dene',
  },
  tooltip: {
    detail: 'Detay sayfasını aç',
    edit: 'Kaydı düzenle',
    delete: 'Kaydı sil',
    assign: 'Partnere cihaz ata',
    unassign: 'Cihaz atamasını kaldır',
  },
  search: { placeholder: 'Ara...' },
  status: {
    noRecords: 'Kayıt bulunamadı',
    noRecordsDescription: 'Gösterilecek herhangi bir veri bulunmuyor.',
    noResults: 'Sonuç bulunamadı',
  },
  table: {
    columns: 'Kolonlar',
    selected: 'seçili',
    clearSelection: 'Temizle',
    total: 'kayıt',
    selectAll: 'Tümünü seç',
    selectRow: 'Satırı seç',
  },
  password: { show: 'Şifreyi göster', hide: 'Şifreyi gizle' },
  errorBoundary: {
    title: 'Bir şeyler ters gitti',
    description:
      'Bu sayfa görüntülenirken beklenmeyen bir hata oluştu. Tekrar deneyebilir veya başka bir sayfaya geçebilirsiniz.',
  },
  changePassword: {
    title: 'Şifre Değiştir',
    description: 'Şifreniz değiştiğinde diğer cihazlardaki tüm oturumlarınız kapatılır.',
    current: 'Mevcut şifre',
    new: 'Yeni şifre',
    confirm: 'Yeni şifre (tekrar)',
    submit: 'Şifreyi Güncelle',
    currentRequired: 'Mevcut şifre zorunlu',
    minLength: 'Şifre en az {{count}} karakter olmalı',
    maxLength: 'Şifre en fazla {{count}} karakter olabilir',
    mismatch: 'Şifreler eşleşmiyor',
    sameAsCurrent: 'Yeni şifre mevcut şifreyle aynı olamaz'
  },
  forgotPassword: {
    description:
      'Yönetici hesabınıza kayıtlı e-posta adresini girin; şifrenizi sıfırlamanız için bir bağlantı gönderelim.',
    email: 'E-posta',
    emailPlaceholder: 'ornek@animaiot.com',
    submit: 'Sıfırlama bağlantısı gönder',
    validEmail: 'Geçerli bir e-posta adresi girin.',
    sentTitle: 'E-postanızı kontrol edin',
    sentDescription:
      'Bu adrese kayıtlı bir hesap varsa birkaç dakika içinde şifre sıfırlama bağlantısı gelecek. Gelen kutunuzu ve spam klasörünü kontrol edin.',
    tryAgain: 'Farklı bir adres dene',
  },
  resetPassword: {
    description:
      'Hesabınız için en az {{count}} karakterli yeni bir şifre belirleyin. Şifreniz değiştiğinde tüm oturumlarınız kapatılır.',
    new: 'Yeni şifre',
    confirm: 'Yeni şifre (tekrar)',
    submit: 'Şifreyi kaydet',
    missingToken: 'Bu şifre sıfırlama bağlantısı eksik veya hatalı. Lütfen yeni bir bağlantı isteyin.',
  },
  sidebar: {
    title: 'Kenar çubuğu',
    toggle: 'Kenar çubuğunu aç/kapat',
    mobileDescription: 'Mobil kenar çubuğu',
  },
};

void i18n.use(initReactI18next).init({
  resources: { tr: { translation } },
  lng: 'tr',
  fallbackLng: 'tr',
  interpolation: { escapeValue: false },
});

export default i18n;
