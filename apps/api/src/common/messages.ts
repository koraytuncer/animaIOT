/**
 * Tüm API mesajlarının tek kaynağı.
 *
 * - success: controller'larda @ResponseMessage ile kullanılır.
 * - error: service'lerde exception mesajı olarak kullanılır.
 * - Frontend bu mesajları merkezi toast'ta olduğu gibi gösterir;
 *   bu yüzden hepsi kullanıcıya dönük Türkçe metinlerdir.
 */
export const MESSAGES = {
  common: {
    unexpectedError: 'Beklenmeyen bir hata oluştu',
    invalidId: 'Geçersiz kayıt kimliği',
    forbidden: 'Bu kayda erişim yetkiniz yok',
    duplicate: 'Bu kayıt zaten mevcut',
  },
  auth: {
    success: {
      register: 'Kayıt başarılı, hoş geldiniz',
      login: 'Giriş başarılı',
    },
    error: {
      emailInUse: 'Bu e-posta adresi zaten kullanılıyor',
      invalidCredentials: 'E-posta veya şifre hatalı',
    },
  },
  farms: {
    success: {
      created: 'Çiftlik oluşturuldu',
      updated: 'Çiftlik güncellendi',
      deleted: 'Çiftlik silindi',
    },
    error: {
      notFound: 'Çiftlik bulunamadı',
      invalidCity: 'Geçersiz il seçimi',
      invalidDistrict: 'Seçilen ilçe ile il uyumlu değil',
      invalidLocation: 'Geçersiz konum bilgisi',
    },
  },
  animals: {
    success: {
      created: 'Hayvan oluşturuldu',
      updated: 'Hayvan güncellendi',
      deleted: 'Hayvan silindi',
    },
    error: {
      notFound: 'Hayvan bulunamadı',
      invalidGender: 'Geçersiz cinsiyet',
      invalidAnimalType: 'Geçersiz hayvan tipi',
      invalidBreed: 'Seçilen ırk hayvan tipi ile uyumlu değil',
      invalidTaxonomy: 'Geçersiz hayvan sınıflandırması',
    },
  },
  devices: {
    success: {
      created: 'Cihaz oluşturuldu',
      updated: 'Cihaz güncellendi',
      deleted: 'Cihaz silindi',
    },
    error: {
      notFound: 'Cihaz bulunamadı',
      hasActiveAssignment: 'Ataması olan cihaz silinemez; önce atamayı kaldırın',
    },
  },
  assignments: {
    success: {
      created: 'Cihaz hayvana atandı',
      ended: 'Atama sonlandırıldı',
    },
    error: {
      notFound: 'Atama bulunamadı',
      deviceBusy:
        'Cihaz başka bir hayvana atanmış durumda; önce mevcut atamayı sonlandırın',
      alreadyAssigned: 'Cihaz zaten bu hayvana atanmış',
      differentFarm: 'Cihaz ve hayvan aynı çiftlikte olmalı',
    },
  },
  ota: {
    success: {
      released: 'Firmware yayınlandı',
    },
  },
} as const;

/** E11000 duplicate-key hatasını alan bazlı Türkçe mesaja çevirir (AllExceptionsFilter kullanır). */
export const DUPLICATE_FIELD_MESSAGES: Record<string, string> = {
  earTag: 'Bu kulak küpesi numarası zaten kayıtlı',
  deviceCode: 'Bu cihaz kodu zaten kayıtlı',
  email: MESSAGES.auth.error.emailInUse,
};
