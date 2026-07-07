/**
 * Admin paneli bilinçli olarak TR-only — i18n yerine merkezi Türkçe metinler.
 * Enum etiketleri: @/lib/labels.ts
 */

export const ROUTE_TITLES = {
  login: 'Yönetici Girişi',
} as const;

export const ROLLOUT_COPY = {
  dialogTitle: 'Yeni OTA Güncellemesi Başlat',
  dialogDescription: 'Firmware seçin, hedef cihazları belirleyin ve dağıtımı planlayın.',
  steps: {
    firmware: 'Firmware',
    target: 'Hedef',
    schedule: 'Zamanlama',
    confirm: 'Onay',
  },
  stepDescriptions: {
    1: 'Dağıtılacak sürümü seçin',
    2: 'Kimler güncellenecek?',
    3: 'Ne zaman başlasın?',
    4: 'Gözden geçir ve başlat',
  },
  firmwareStep: {
    hint: 'Dağıtmak istediğiniz firmware sürümünü seçin.',
    empty: 'Henüz yüklenmiş firmware yok.',
    required: 'Firmware seçimi zorunlu',
  },
  targetStep: {
    hint: "Bu firmware'in kimlere gönderileceğini belirleyin.",
    otaDisabledPrefix: 'cihazın güncelleme politikası OTA değil.',
    otaDisabledSuffix:
      'Bu cihazlara güncelleme gönderilmez (Manuel politika). Cihaz konfigürasyonundan veya bir profilden bu cihazları OTA politikasına alın.',
    affectedDevices: 'Etkilenecek Uyumlu Cihazlar',
    deviceCount: (n: number) => `${n} Cihaz`,
    selectPartner: 'Partner Seç',
    affectedPartnerDevices: 'Etkilenecek Cihazlar — istemediğinizi kaldırabilirsiniz',
    noPartnerDevices: 'Seçilen partner(lar)a atanmış cihaz bulunmuyor.',
    incompatiblePartnerDevices: (total: number) =>
      `Seçilen partner(lar)ın ${total} cihazı var ancak hiçbiri bu firmware'in donanım tipiyle uyumlu değil.`,
    selectDevices: 'Cihaz Seç',
    partnerDeviceLabel: {
      none: '0 cihaz',
      all: (n: number) => `${n} cihaz`,
      partial: (compatible: number, total: number) => `${compatible}/${total} uyumlu`,
    },
    options: {
      all: {
        label: 'Tüm Cihazlar',
        description: 'Seçili firmware ile uyumlu tüm OTA-aktif cihazlar',
      },
      partners: {
        label: 'Partnerya Göre',
        description: 'Belirli partnerlara ait cihazlar',
      },
      devices: {
        label: 'Belirli Cihazlar',
        description: 'Tek tek seçilen cihazlar',
      },
    },
    validation: {
      partnerRequired: 'En az bir partner seçilmeli',
      deviceRequired: 'En az bir cihaz seçilmeli',
      partnerDeviceRequired: 'Seçili partner(lar)ın en az bir cihazı seçili olmalı',
    },
  },
  scheduleStep: {
    hint: 'Dağıtım zamanlaması ve ek seçenekleri belirleyin.',
    timing: 'Zamanlama',
    immediate: { label: 'Hemen Başlat', desc: 'Rollout anında başlar' },
    scheduled: { label: 'İleri Tarih', desc: 'Belirtilen zamanda başlar' },
    startTime: 'Başlangıç Zamanı',
    extraOptions: 'Ek Seçenekler',
    percentageLabel: 'Kademeli Dağıtım % (opsiyonel)',
    percentageHint: 'Hedef cihazların yüzde kaçına bu sürüm gönderilsin?',
    percentagePlaceholder: '100 (tümü)',
    rollbackLabel: 'Rollback Sürümü (opsiyonel)',
    rollbackPlaceholder: 'Rollback seçilmedi',
    rollbackNone: 'Rollback yok',
    rollbackHint: 'Hata durumunda hangi sürüme dönülsün?',
  },
  confirmStep: {
    hint: 'Aşağıdaki ayarları onaylayarak dağıtımı başlatın.',
    softwareDetails: 'Yazılım Detayları',
    rolloutPlan: 'Dağıtım Planı',
    firmware: 'Firmware',
    hardwareType: 'Donanım Tipi',
    rollback: 'Rollback',
    target: 'Hedef',
    timing: 'Zamanlama',
    gradual: 'Kademeli Dağıtım',
    immediate: 'Hemen',
    partnerCount: (n: number) => `(${n} partner)`,
    deviceCount: (n: number) => `(${n} cihaz)`,
    successTitle: '✓ Rollout oluşturuldu',
    successDetail: (targeted: number, eligible: number, skipped: number) =>
      `${targeted} hedef, ${eligible} uyumlu, ${skipped} atlandı`,
  },
  footer: {
    cancel: 'İptal',
    back: 'Geri',
    next: 'İleri',
    start: 'Dağıtımı Başlat',
    noPermission: 'Bu işlem için yetkiniz yok',
  },
  confirmDialog: {
    title: 'OTA dağıtımını başlat',
    description: 'Seçilen hedeflere firmware dağıtımı başlatılacak. Bu işlem geri alınamaz.',
    confirm: 'Dağıtımı Başlat',
  },
  channelLabels: {
    stable: 'Stable (Kararlı)',
    beta: 'Beta',
    dev: 'Dev (Geliştirici)',
  },
} as const;
