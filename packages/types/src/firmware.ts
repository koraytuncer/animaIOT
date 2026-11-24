import type {
  FirmwareUpdateStatus,
  RolloutScheduleType,
  RolloutTargetType,
  UpdateChannel,
  WebhookDeliveryStatus,
} from './enums';

/** Yüklenmiş firmware sürümü (`/admin/firmware`). */
export interface FirmwareVersion {
  _id: string;
  version: string;
  hardwareType: string;
  supportedHardware: string[];
  fileName: string;
  fileSize: number;
  /** Sunucunun hesapladığı SHA-256 (hex). */
  checksum: string;
  storageKey: string;
  releaseNote?: string;
  channel: UpdateChannel;
  createdAt: string;
  updatedAt: string;
}

/** OTA dağıtımı (`/admin/firmware/rollouts`). */
export interface FirmwareRollout {
  _id: string;
  firmwareId: string;
  firmwareVersion: string;
  targetType: RolloutTargetType;
  targetPartnerIds?: string[];
  targetDeviceIds?: string[];
  scheduleType: RolloutScheduleType;
  /** ISO 8601. */
  scheduledAt?: string;
  startedAt?: string;
  finishedAt?: string;
  cancelledAt?: string;
  /** Kademeli dağıtım yüzdesi (1–100); boşsa uygun cihazların tamamı. */
  percentage?: number;
  status: FirmwareUpdateStatus;
  /** Yüzde uygulandıktan sonra seçilen cihaz sayısı. */
  totalDevices: number;
  successCount: number;
  failedCount: number;
  /** Hedeflenen ve OTA'ya uygun cihaz sayısı (yüzdelik kohort seçilmeden önce). */
  eligibleDevices?: number;
  /** Otomatik durdurma eşiği (%). Boşsa sunucu varsayılanı kullanılır. */
  failureThresholdPercent?: number;
  /** Hata oranı eşiği aşıldığı için otomatik durdurulduğu an — durum `failed` olur. */
  haltedAt?: string;
  haltReason?: string;
  createdAt: string;
}

/** `POST /admin/firmware/:id/rollout` gövdesi. */
export interface CreateRolloutInput {
  firmwareId: string;
  targetType: RolloutTargetType;
  targetPartnerIds?: string[];
  targetDeviceIds?: string[];
  scheduleType: RolloutScheduleType;
  /** ISO 8601 — `scheduleType: scheduled` iken zorunlu. */
  scheduledAt?: string;
  percentage?: number;
  failureThresholdPercent?: number;
}

/** `POST /admin/firmware/:id/rollout` yanıtı. */
export interface CreateRolloutResult {
  rollout: FirmwareRollout;
  /** Hedeflenen cihaz sayısı. */
  targeted: number;
  /** OTA'ya uygun olanlar. */
  eligible: number;
  /** Yüzde uygulandıktan sonra seçilen kohort. */
  selected: number;
  /** Uygun olmadığı için atlananlar. */
  skipped: number;
}

/** Tek bir cihazın güncelleme kaydı. */
export interface FirmwareUpdateRecord {
  _id: string;
  deviceId: string;
  deviceCode: string;
  firmwareId: string;
  rolloutId?: string;
  fromVersion: string;
  toVersion: string;
  status: FirmwareUpdateStatus;
  attempt: number;
  errorMessage?: string;
  startedAt: string;
  completedAt?: string;
}

export interface RolloutDetail {
  rollout: FirmwareRollout;
  records: FirmwareUpdateRecord[];
}

export interface FirmwareDetail {
  firmware: FirmwareVersion;
  rollouts: FirmwareRollout[];
  history: FirmwareUpdateRecord[];
}

/** Webhook teslimat kaydı (`/admin/webhooks/:id/deliveries`). */
export interface WebhookDelivery {
  _id: string;
  webhookId: string;
  event: string;
  url: string;
  requestBody: string;
  responseStatus?: number;
  responseBody?: string;
  status: WebhookDeliveryStatus;
  duration?: number;
  errorMessage?: string;
  /** Yapılan deneme sayısı (üstel geri çekilmeyle yeniden denenir). */
  attempt?: number;
  nextAttemptAt?: string;
  createdAt: string;
}

/** Teslimat listesi `?limit=` sınırları. */
export const WEBHOOK_DELIVERIES_DEFAULT_LIMIT = 50;
export const WEBHOOK_DELIVERIES_MAX_LIMIT = 200;
