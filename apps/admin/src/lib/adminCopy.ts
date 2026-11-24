/**
 * Admin paneli bilinçli olarak TR-only — i18n yerine merkezi Türkçe metinler.
 * Enum etiketleri: @/lib/labels.ts
 */

import { SIMULATOR_ENABLED } from '@/core/config/features';
import { ROUTES } from '@/routes/paths';
import {
  Bell,
  Building2,
  Cpu,
  FlaskConical,
  HardDrive,
  LayoutDashboard,
  LifeBuoy,
  Router,
  ScrollText,
  Settings,
  ShieldCheck,
  Sliders,
  Upload,
  Webhook,
  type LucideIcon,
} from 'lucide-react';

export const ROUTE_TITLES = {
  login: 'Yönetici Girişi',
} as const;

export const PAGE_TITLES: Record<string, string> = {
  [ROUTES.home]: 'Genel Bakış',
  [ROUTES.partners]: 'Partnerler',
  [ROUTES.devices]: 'Cihazlar',
  [ROUTES.tickets]: 'Destek Talepleri',
  [ROUTES.account]: 'Hesabım',
  [ROUTES.firmware]: 'OTA & Firmware',
  [ROUTES.auditLogs]: 'Aktivite Logları',
  [ROUTES.gateways]: "Gateway'ler",
  [ROUTES.adminUsers]: 'Ekip & Yetkiler',
  [ROUTES.integrations]: 'Entegrasyonlar',
  [ROUTES.settings]: 'Sistem Ayarları',
  [ROUTES.configProfiles]: 'Cihaz Profilleri',
  [ROUTES.ota]: 'OTA Güncellemeleri',
  [ROUTES.alarmRules]: 'Alarm Kuralları',
  [ROUTES.simulator]: 'Cihaz Simülatörü',
};

export const PAGE_HEADERS = {
  dashboard: 'Genel Bakış',
  partners: 'Partnerler',
  devices: 'Cihazlar',
  tickets: 'Destek Talepleri',
  account: 'Hesabım',
  firmware: 'Firmware',
  auditLogs: 'Aktivite Logları',
  gateways: "Gateway'ler",
  adminUsers: 'Ekip & Yetkiler',
  integrations: 'Entegrasyonlar',
  settings: 'Sistem Ayarları',
  configProfiles: 'Cihaz Profili',
  ota: 'OTA Güncellemeleri',
  alarmRules: 'Alarm Kuralları',
  simulator: 'Cihaz Simülatörü',
} as const;

export const COLUMN_LABELS = {
  deviceCode: 'Cihaz Kodu',
  partner: 'Partner',
  farm: 'Çiftlik',
  status: 'Durum',
  hardwareType: 'Donanım Tipi',
  updatePolicy: 'Güncelleme Politikası',
  updateChannel: 'Kanal',
  lastSeen: 'Son Görülme',
  partnerName: 'Partner Adı',
  email: 'E-posta',
  deviceCount: 'Cihaz Sayısı',
  contact: 'Yetkili',
  phone: 'Telefon',
  subject: 'Konu',
  priority: 'Öncelik',
  createdAt: 'Oluşturulma',
  name: 'Ad',
  url: 'URL',
  events: 'Olaylar',
  active: 'Aktif',
} as const;

export interface NavItemCopy {
  title: string;
  url: string;
  icon: LucideIcon;
}

export interface NavGroupCopy {
  label: string;
  items: NavItemCopy[];
}

const ALL_NAV_GROUPS: NavGroupCopy[] = [
  {
    label: 'Genel',
    items: [{ title: 'Genel Bakış', url: ROUTES.home, icon: LayoutDashboard }],
  },
  {
    label: 'Operasyon',
    items: [
      { title: 'Cihazlar', url: ROUTES.devices, icon: Cpu },
      { title: "Gateway'ler", url: ROUTES.gateways, icon: Router },
      { title: 'Partnerler', url: ROUTES.partners, icon: Building2 },
      { title: 'Destek', url: ROUTES.tickets, icon: LifeBuoy },
    ],
  },
  {
    label: 'IoT Kontrol Planı',
    items: [
      { title: 'Cihaz Profilleri', url: ROUTES.configProfiles, icon: Sliders },
      { title: 'Firmware', url: ROUTES.firmware, icon: HardDrive },
      { title: 'OTA Güncellemeleri', url: ROUTES.ota, icon: Upload },
      { title: 'Alarm Kuralları', url: ROUTES.alarmRules, icon: Bell },
    ],
  },
  {
    label: 'Yönetim',
    items: [
      { title: 'Ekip & Yetkiler', url: ROUTES.adminUsers, icon: ShieldCheck },
      { title: 'Sistem Ayarları', url: ROUTES.settings, icon: Settings },
      { title: 'Entegrasyonlar', url: ROUTES.integrations, icon: Webhook },
      { title: 'Aktivite Logları', url: ROUTES.auditLogs, icon: ScrollText },
    ],
  },
  {
    label: 'Geliştirme',
    items: [{ title: 'Cihaz Simülatörü', url: ROUTES.simulator, icon: FlaskConical }],
  },
];

/** Simülatör grubu yalnızca özellik açıkken menüde görünür. */
export const NAV_GROUPS: NavGroupCopy[] = ALL_NAV_GROUPS.filter(
  (group) => SIMULATOR_ENABLED || group.items.every((item) => item.url !== ROUTES.simulator),
);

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
    percentageHint:
      'Uygun cihazların yüzde kaçına bu sürüm gönderilsin? Aynı sürüm için daha yüksek yüzdeyle açılan dağıtım kalan cihazları kapsar.',
    percentagePlaceholder: '100 (tümü)',
    thresholdLabel: 'Otomatik Durdurma Eşiği % (opsiyonel)',
    thresholdPlaceholder: 'Sunucu varsayılanı',
    thresholdHint:
      'Tamamlanan güncellemelerdeki hata oranı bu yüzdeye ulaşırsa dağıtım otomatik durdurulur.',
  },
  confirmStep: {
    hint: 'Aşağıdaki ayarları onaylayarak dağıtımı başlatın.',
    softwareDetails: 'Yazılım Detayları',
    rolloutPlan: 'Dağıtım Planı',
    firmware: 'Firmware',
    hardwareType: 'Donanım Tipi',
    threshold: 'Otomatik Durdurma Eşiği',
    target: 'Hedef',
    timing: 'Zamanlama',
    gradual: 'Kademeli Dağıtım',
    immediate: 'Hemen',
    partnerCount: (n: number) => `(${n} partner)`,
    deviceCount: (n: number) => `(${n} cihaz)`,
    successTitle: '✓ Rollout oluşturuldu',
    successDetail: (targeted: number, eligible: number, selected: number, skipped: number) =>
      `${targeted} hedef, ${eligible} uyumlu, ${selected} seçildi, ${skipped} atlandı`,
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
