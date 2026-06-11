/**
 * Backend tüm yanıtları bu zarfla döner.
 * Başarı: { success: true, message, data }
 * Hata:   { success: false, message, data: null }
 */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
