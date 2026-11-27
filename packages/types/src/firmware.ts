import type {
  FirmwareUpdateStatus,
  RolloutRollbackTrigger,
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
  /**
   * Geri dönülecek sürüm. Boşsa geri dönüşte her cihaz rollout öncesi sürümüne
   * (güncelleme kaydındaki `fromFirmwareId` / `fromVersion`) döndürülür.
   */
  rollbackFirmwareId?: string;
  /** Geri dönüşün kuyruğa alındığı an (otomatik durdurma veya "iptal et ve geri al"). */
  rolledBackAt?: string;
  rollbackTrigger?: RolloutRollbackTrigger;
  /** Geri dönüş kaydı açılan cihaz sayısı. */
  rollbackDeviceCount?: number;
  /** Uyumlu geri dönüş sürümü bulunamadığı / başka güncellemesi aktif olduğu için atlanan cihazlar. */
  rollbackSkippedCount?: number;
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
  /** Opsiyonel geri dönülecek sürüm — durdurma / "iptal et ve geri al" anında kullanılır. */
  rollbackFirmwareId?: string;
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
  /** `true` → rollout geri alınırken açılan geri dönüş kaydı (`toVersion` eski sürümdür). */
  isRollback?: boolean;
  /** Kayıt açılırken cihazın çalıştırdığı firmware (biliniyorsa). */
  fromFirmwareId?: string;
  fromVersion: string;
  toVersion: string;
  status: FirmwareUpdateStatus;
  attempt: number;
  errorMessage?: string;
  startedAt: string;
  completedAt?: string;
}

/** Geri dönüş kayıtlarının durum dağılımı (`RolloutDetail.rollbackProgress`). */
export interface RolloutRollbackProgress {
  total: number;
  pending: number;
  inProgress: number;
  success: number;
  failed: number;
  cancelled: number;
}

export interface RolloutDetail {
  rollout: FirmwareRollout;
  /** Rollout kayıtları + varsa geri dönüş kayıtları (`isRollback: true`). */
  records: FirmwareUpdateRecord[];
  /** Yalnızca geri dönüş kuyruğa alınmışsa (`rollout.rolledBackAt`) döner. */
  rollbackProgress?: RolloutRollbackProgress;
}

/** `POST /admin/firmware/rollouts/:rolloutId/cancel` gövdesi. */
export interface CancelRolloutInput {
  /** `true` → yeni sürümü almış/denemiş cihazlar geri dönüş kuyruğuna alınır. */
  rollback?: boolean;
}

/** `POST /admin/firmware/rollouts/:rolloutId/cancel` yanıtı. */
export interface CancelRolloutResult {
  ok: true;
  /** Yalnızca `rollback: true` ile: geri dönüş kaydı açılan / atlanan cihaz sayısı. */
  rollbackDeviceCount?: number;
  rollbackSkippedCount?: number;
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
