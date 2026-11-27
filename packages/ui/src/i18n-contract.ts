/**
 * @repo/ui bileşenlerinin, kullanan uygulamanın varsayılan i18n namespace'inde
 * bulunmasını beklediği çeviri anahtarları. Uygulamalar kendi kaynaklarını bu tipe
 * karşı doğrular (web: `tr/common.json`, admin: `core/i18n`); eksik anahtar derleme
 * hatası olur ve arayüzde ham key görünmez.
 */
export interface UiTranslations {
  actions: {
    cancel: string;
    confirm: string;
    dismiss: string;
    detail: string;
    edit: string;
    delete: string;
    assign: string;
    unassign: string;
    retry: string;
  };
  tooltip: {
    detail: string;
    edit: string;
    delete: string;
    assign: string;
    unassign: string;
  };
  search: { placeholder: string };
  status: {
    noRecords: string;
    noRecordsDescription: string;
    noResults: string;
  };
  table: {
    columns: string;
    selected: string;
    clearSelection: string;
    total: string;
    selectAll: string;
    selectRow: string;
  };
  password: { show: string; hide: string };
  /** RouteErrorBoundary yedek ekranı (yeniden dene etiketi: `actions.retry`). */
  errorBoundary: { title: string; description: string };
  /** ChangePasswordCard metinleri — minLength/maxLength `{{count}}` alır. */
  changePassword: {
    title: string;
    description: string;
    current: string;
    new: string;
    confirm: string;
    submit: string;
    currentRequired: string;
    minLength: string;
    maxLength: string;
    mismatch: string;
    sameAsCurrent: string;
  };
  /** ForgotPasswordForm metinleri — onay metni hesabın varlığını açık etmemelidir. */
  forgotPassword: {
    description: string;
    email: string;
    emailPlaceholder: string;
    submit: string;
    validEmail: string;
    sentTitle: string;
    sentDescription: string;
    tryAgain: string;
  };
  /**
   * ResetPasswordForm metinleri — `description` `{{count}}` (asgari uzunluk) alır; uzunluk ve
   * eşleşme hataları `changePassword.*` anahtarlarından okunur.
   */
  resetPassword: {
    description: string;
    new: string;
    confirm: string;
    submit: string;
    missingToken: string;
  };
  sidebar: { title: string; toggle: string; mobileDescription: string };
}
