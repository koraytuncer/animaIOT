/**
 * i18n çeviri anahtarları — tüm kullanıcıya dönük mesajların tek kaynağı.
 *
 * Değerler artık düz metin değil, i18n key'leridir.
 * Gerçek çeviri AllExceptionsFilter ve TransformInterceptor'da
 * I18nService aracılığıyla yapılır.
 *
 * Anahtar formatı: <namespace>.<yol> → i18n dosyasındaki karşılık.
 * Örn: 'farms.error.notFound' → i18n/tr/farms.json > error.notFound
 */
export const MESSAGES = {
  common: {
    unexpectedError: 'common.unexpectedError',
    invalidId: 'common.invalidId',
    forbidden: 'common.forbidden',
    duplicate: 'common.duplicate',
  },
  auth: {
    success: {
      register: 'auth.success.register',
      login: 'auth.success.login',
    },
    error: {
      emailInUse: 'auth.error.emailInUse',
      invalidCredentials: 'auth.error.invalidCredentials',
    },
  },
  farms: {
    success: {
      created: 'farms.success.created',
      updated: 'farms.success.updated',
      deleted: 'farms.success.deleted',
    },
    error: {
      notFound: 'farms.error.notFound',
      invalidCity: 'farms.error.invalidCity',
      invalidDistrict: 'farms.error.invalidDistrict',
      invalidLocation: 'farms.error.invalidLocation',
      invalidCountry: 'farms.error.invalidCountry',
    },
  },
  animals: {
    success: {
      created: 'animals.success.created',
      updated: 'animals.success.updated',
      deleted: 'animals.success.deleted',
    },
    error: {
      notFound: 'animals.error.notFound',
      invalidGender: 'animals.error.invalidGender',
      invalidAnimalType: 'animals.error.invalidAnimalType',
      invalidBreed: 'animals.error.invalidBreed',
      invalidTaxonomy: 'animals.error.invalidTaxonomy',
    },
  },
  devices: {
    success: {
      created: 'devices.success.created',
      updated: 'devices.success.updated',
      deleted: 'devices.success.deleted',
    },
    error: {
      notFound: 'devices.error.notFound',
      hasActiveAssignment: 'devices.error.hasActiveAssignment',
    },
  },
  assignments: {
    success: {
      created: 'assignments.success.created',
      ended: 'assignments.success.ended',
    },
    error: {
      notFound: 'assignments.error.notFound',
      deviceBusy: 'assignments.error.deviceBusy',
      alreadyAssigned: 'assignments.error.alreadyAssigned',
      differentFarm: 'assignments.error.differentFarm',
    },
  },
  ota: {
    success: {
      released: 'ota.success.released',
    },
  },
} as const;

/**
 * MongoDB E11000 duplicate-key hatasını alan bazlı i18n key'ine çevirir.
 * AllExceptionsFilter bu map'i kullanır.
 */
export const DUPLICATE_FIELD_MESSAGES: Record<string, string> = {
  earTag: 'common.duplicateField.earTag',
  deviceCode: 'common.duplicateField.deviceCode',
  email: 'common.duplicateField.email',
};
