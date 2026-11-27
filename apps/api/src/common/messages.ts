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

/** i18n anahtarı */
export type MessageKey = string;

export type FirmwareMessageMap = {
  success: {
    uploaded: MessageKey;
    deleted: MessageKey;
    rolloutCreated: MessageKey;
  };
  error: {
    notFound: MessageKey;
    fileRequired: MessageKey;
    invalidFileType: MessageKey;
    duplicateVersion: MessageKey;
    invalidSchedule: MessageKey;
    rolloutNotFound: MessageKey;
    rolloutNotCancellable: MessageKey;
    checksumMismatch: MessageKey;
    invalidRollbackFirmware: MessageKey;
  };
};

/** Admin paneli firmware i18n anahtarları */
export const ADMIN_FIRMWARE_MESSAGES: FirmwareMessageMap = {
  success: {
    uploaded: 'admin.firmware.success.uploaded',
    deleted: 'admin.firmware.success.deleted',
    rolloutCreated: 'admin.firmware.success.rolloutCreated',
  },
  error: {
    notFound: 'admin.firmware.error.notFound',
    fileRequired: 'admin.firmware.error.fileRequired',
    invalidFileType: 'admin.firmware.error.invalidFileType',
    duplicateVersion: 'admin.firmware.error.duplicateVersion',
    invalidSchedule: 'admin.firmware.error.invalidSchedule',
    rolloutNotFound: 'admin.firmware.error.rolloutNotFound',
    rolloutNotCancellable: 'admin.firmware.error.rolloutNotCancellable',
    checksumMismatch: 'admin.firmware.error.checksumMismatch',
    invalidRollbackFirmware: 'admin.firmware.error.invalidRollbackFirmware',
  },
};

export const ADMIN_USERS_MESSAGES = {
  success: {
    created: 'admin.users.success.created',
    updated: 'admin.users.success.updated',
    deleted: 'admin.users.success.deleted',
  },
  error: {
    notFound: 'admin.users.error.notFound',
    cannotDeleteSelf: 'admin.users.error.cannotDeleteSelf',
    lastSuperAdmin: 'admin.users.error.lastSuperAdmin',
  },
} as const;

export const ADMIN_WEBHOOKS_MESSAGES = {
  success: {
    created: 'admin.webhooks.success.created',
    updated: 'admin.webhooks.success.updated',
    deleted: 'admin.webhooks.success.deleted',
    tested: 'admin.webhooks.success.tested',
  },
  error: {
    notFound: 'admin.webhooks.error.notFound',
    unsafeUrl: 'admin.webhooks.error.unsafeUrl',
  },
} as const;

export const ADMIN_SETTINGS_MESSAGES = {
  success: {
    updated: 'admin.settings.success.updated',
    smtpUpdated: 'admin.settings.success.smtpUpdated',
    smtpTested: 'admin.settings.success.smtpTested',
  },
  error: {
    smtpNotConfigured: 'admin.settings.error.smtpNotConfigured',
    smtpTestFailed: 'admin.settings.error.smtpTestFailed',
  },
} as const;

export const ADMIN_GATEWAYS_MESSAGES = {
  success: {
    created: 'admin.gateways.success.created',
    updated: 'admin.gateways.success.updated',
    deleted: 'admin.gateways.success.deleted',
  },
  error: {
    notFound: 'admin.gateways.error.notFound',
  },
} as const;

export const ADMIN_ALARM_RULES_MESSAGES = {
  success: {
    updated: 'admin.alarmRules.success.updated',
  },
} as const;

export const ADMIN_MESSAGES = {
  firmware: ADMIN_FIRMWARE_MESSAGES,
  users: ADMIN_USERS_MESSAGES,
  webhooks: ADMIN_WEBHOOKS_MESSAGES,
  settings: ADMIN_SETTINGS_MESSAGES,
  gateways: ADMIN_GATEWAYS_MESSAGES,
  alarmRules: ADMIN_ALARM_RULES_MESSAGES,
} as const;

export const MESSAGES = {
  common: {
    unexpectedError: 'common.unexpectedError',
    invalidId: 'common.invalidId',
    invalidDateRange: 'common.invalidDateRange',
    forbidden: 'common.forbidden',
    duplicate: 'common.duplicate',
  },
  auth: {
    success: {
      register: 'auth.success.register',
      login: 'auth.success.login',
      profileUpdated: 'auth.success.profileUpdated',
      tokenRefreshed: 'auth.success.tokenRefreshed',
      logout: 'auth.success.logout',
      passwordChanged: 'auth.success.passwordChanged',
      passwordResetRequested: 'auth.success.passwordResetRequested',
      passwordReset: 'auth.success.passwordReset',
    },
    error: {
      emailInUse: 'auth.error.emailInUse',
      invalidCredentials: 'auth.error.invalidCredentials',
      invalidRefreshToken: 'auth.error.invalidRefreshToken',
      refreshTokenReused: 'auth.error.refreshTokenReused',
      usePartnerLogin: 'auth.error.usePartnerLogin',
      accountInactive: 'auth.error.accountInactive',
      invalidCurrentPassword: 'auth.error.invalidCurrentPassword',
      untrustedOrigin: 'auth.error.untrustedOrigin',
      invalidResetToken: 'auth.error.invalidResetToken',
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
      hasChildren: 'farms.error.hasChildren',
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
      claimed: 'devices.success.claimed',
      updated: 'devices.success.updated',
      deleted: 'devices.success.deleted',
      unassigned: 'devices.success.unassigned',
    },
    error: {
      notFound: 'devices.error.notFound',
      hasActiveAssignment: 'devices.error.hasActiveAssignment',
      alreadyClaimed: 'devices.error.alreadyClaimed',
      invalidPairingCode: 'devices.error.invalidPairingCode',
      pairingCodeExhausted: 'devices.error.pairingCodeExhausted',
      notAssignedToPartner: 'devices.error.notAssignedToPartner',
      configProfileNotFound: 'devices.error.configProfileNotFound',
      invalidCredentials: 'devices.error.invalidCredentials',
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
    error: {
      noActiveUpdate: 'ota.error.noActiveUpdate',
      invalidRange: 'ota.error.invalidRange',
    },
  },
  partners: {
    success: {
      created: 'partners.success.created',
      registered: 'partners.success.registered',
      settingsUpdated: 'partners.success.settingsUpdated',
      approved: 'partners.success.approved',
      updated: 'partners.success.updated',
      apiKeyRegenerated: 'partners.success.apiKeyRegenerated',
      devicesAssigned: 'partners.success.devicesAssigned',
      alarmRulesUpdated: 'partners.success.alarmRulesUpdated',
      alarmRulesReset: 'partners.success.alarmRulesReset',
    },
    error: {
      notFound: 'partners.error.notFound',
      pendingApproval: 'partners.error.pendingApproval',
      suspended: 'partners.error.suspended',
      invalidApiKey: 'partners.error.invalidApiKey',
    },
  },
  tickets: {
    success: {
      created: 'tickets.success.created',
      updated: 'tickets.success.updated',
    },
    error: {
      notFound: 'tickets.error.notFound',
    },
  },
  alarms: {
    success: {
      resolved: 'alarms.success.resolved',
    },
    error: {
      notFound: 'alarms.error.notFound',
    },
  },
  admin: ADMIN_MESSAGES,
} as const;

/**
 * E-posta içerikleri (`i18n/<dil>/mail.json`) — HTTP yanıtı değil, gönderilen mailin metinleri.
 * Parametreler nestjs-i18n biçiminde (`{name}`) verilir.
 */
export const MAIL_MESSAGES = {
  footer: 'mail.footer',
  greeting: 'mail.greeting',
  passwordReset: {
    subject: 'mail.passwordReset.subject',
    intro: 'mail.passwordReset.intro',
    action: 'mail.passwordReset.action',
    linkHint: 'mail.passwordReset.linkHint',
    expiry: 'mail.passwordReset.expiry',
    ignore: 'mail.passwordReset.ignore',
  },
  smtpTest: {
    subject: 'mail.smtpTest.subject',
    body: 'mail.smtpTest.body',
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
