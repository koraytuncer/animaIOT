/** Yönetici paneline erişim yetkisi olmayan hesapla giriş denemesi. */
export class AdminAccessDeniedError extends Error {
  constructor(message = 'Bu hesabın yönetici paneline erişim yetkisi bulunmuyor.') {
    super(message);
    this.name = 'AdminAccessDeniedError';
  }
}
