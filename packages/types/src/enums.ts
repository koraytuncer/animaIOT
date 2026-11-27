// Kullanici hesap tipi
export const AccountType = {
  Individual: 'individual',
  Corporate: 'corporate',
  Company: 'company',
  Admin: 'admin',
} as const;
export type AccountType = (typeof AccountType)[keyof typeof AccountType];
export const ACCOUNT_TYPE_VALUES = Object.values(AccountType);

// Partner onay/durum
export const PartnerStatus = {
  Pending: 'pending',
  Active: 'active',
  Suspended: 'suspended',
} as const;
export type PartnerStatus = (typeof PartnerStatus)[keyof typeof PartnerStatus];
export const PARTNER_STATUS_VALUES = Object.values(PartnerStatus);

// Cihaz canli durumu
export const DeviceStatus = {
  Online: 'online',
  Offline: 'offline',
  Unknown: 'unknown',
} as const;
export type DeviceStatus = (typeof DeviceStatus)[keyof typeof DeviceStatus];
export const DEVICE_STATUS_VALUES = Object.values(DeviceStatus);

// Cihaz haberlesme protokolu
export const DeviceProtocol = {
  Http: 'http',
  Https: 'https',
  Mqtt: 'mqtt',
  Lora: 'lora',
} as const;
export type DeviceProtocol = (typeof DeviceProtocol)[keyof typeof DeviceProtocol];
export const DEVICE_PROTOCOL_VALUES = Object.values(DeviceProtocol);

// Telemetri hedef tipi
export const DeviceTargetType = {
  Http: 'http',
  Mqtt: 'mqtt',
} as const;
export type DeviceTargetType = (typeof DeviceTargetType)[keyof typeof DeviceTargetType];
export const DEVICE_TARGET_TYPE_VALUES = Object.values(DeviceTargetType);

// Firmware guncelleme modu (geriye donuk — UpdatePolicy ile ayni degerler)
export const FirmwareMode = {
  Manual: 'manual',
  Ota: 'ota',
} as const;
export type FirmwareMode = (typeof FirmwareMode)[keyof typeof FirmwareMode];
export const FIRMWARE_MODE_VALUES = Object.values(FirmwareMode);

// Cihaz OTA guncelleme politikasi — tek kaynak, boolean yok
export const UpdatePolicy = {
  Disabled: 'disabled',
  Manual: 'manual',
  Ota: 'ota',
} as const;
export type UpdatePolicy = (typeof UpdatePolicy)[keyof typeof UpdatePolicy];
export const UPDATE_POLICY_VALUES = Object.values(UpdatePolicy);

/** OTA polling ile guncelleme alabilir mi */
export function isOtaUpdatePolicy(policy: UpdatePolicy): boolean {
  return policy === UpdatePolicy.Ota;
}

// Konfigurasyon kaynagi — cihaz hangi modda calisiyor
export const ConfigSource = {
  Profile: 'profile',
  Snapshot: 'snapshot',
  Manual: 'manual',
} as const;
export type ConfigSource = (typeof ConfigSource)[keyof typeof ConfigSource];
export const CONFIG_SOURCE_VALUES = Object.values(ConfigSource);

// Firmware dagitim kanali
export const UpdateChannel = {
  Stable: 'stable',
  Beta: 'beta',
  Dev: 'dev',
} as const;
export type UpdateChannel = (typeof UpdateChannel)[keyof typeof UpdateChannel];
export const UPDATE_CHANNEL_VALUES = Object.values(UpdateChannel);

// Rollout hedef tipi
export const RolloutTargetType = {
  Devices: 'devices',
  Partners: 'partners',
  HardwareType: 'hardware_type',
  ConfigProfile: 'config_profile',
  All: 'all',
} as const;
export type RolloutTargetType = (typeof RolloutTargetType)[keyof typeof RolloutTargetType];
export const ROLLOUT_TARGET_TYPE_VALUES = Object.values(RolloutTargetType);

// Config profil uygulama modu
export const ConfigApplyMode = {
  Assign: 'assign',
  Snapshot: 'snapshot',
} as const;
export type ConfigApplyMode = (typeof ConfigApplyMode)[keyof typeof ConfigApplyMode];
export const CONFIG_APPLY_MODE_VALUES = Object.values(ConfigApplyMode);

// Rollout zamanlama tipi
export const RolloutScheduleType = {
  Immediate: 'immediate',
  Scheduled: 'scheduled',
} as const;
export type RolloutScheduleType = (typeof RolloutScheduleType)[keyof typeof RolloutScheduleType];
export const ROLLOUT_SCHEDULE_TYPE_VALUES = Object.values(RolloutScheduleType);

// Rollout geri dönüşünü (rollback) tetikleyen olay
export const RolloutRollbackTrigger = {
  /** Hata oranı eşiği aşıldı — otomatik durdurma. */
  Halt: 'halt',
  /** Admin "iptal et ve geri al" seçti. */
  Cancel: 'cancel',
} as const;
export type RolloutRollbackTrigger =
  (typeof RolloutRollbackTrigger)[keyof typeof RolloutRollbackTrigger];
export const ROLLOUT_ROLLBACK_TRIGGER_VALUES = Object.values(RolloutRollbackTrigger);

// Destek talebi durumu
export const TicketStatus = {
  Open: 'open',
  InProgress: 'in_progress',
  Resolved: 'resolved',
  Closed: 'closed',
} as const;
export type TicketStatus = (typeof TicketStatus)[keyof typeof TicketStatus];
export const TICKET_STATUS_VALUES = Object.values(TicketStatus);

// Destek talebi onceligi
export const TicketPriority = {
  Low: 'low',
  Normal: 'normal',
  High: 'high',
} as const;
export type TicketPriority = (typeof TicketPriority)[keyof typeof TicketPriority];
export const TICKET_PRIORITY_VALUES = Object.values(TicketPriority);

// Cihaz atama kaldirma nedeni
export const UnassignReason = {
  AnimalSold: 'animal_sold',
  AnimalDied: 'animal_died',
  DeviceFaulty: 'device_faulty',
  Other: 'other',
} as const;
export type UnassignReason = (typeof UnassignReason)[keyof typeof UnassignReason];
export const UNASSIGN_REASON_VALUES = Object.values(UnassignReason);

// Firmware guncelleme durumu
export const FirmwareUpdateStatus = {
  Pending: 'pending',
  InProgress: 'in_progress',
  Success: 'success',
  Failed: 'failed',
  Cancelled: 'cancelled',
} as const;
export type FirmwareUpdateStatus = (typeof FirmwareUpdateStatus)[keyof typeof FirmwareUpdateStatus];
export const FIRMWARE_UPDATE_STATUS_VALUES = Object.values(FirmwareUpdateStatus);

// Gateway durumu
export const GatewayStatus = {
  Online: 'online',
  Offline: 'offline',
  Maintenance: 'maintenance',
} as const;
export type GatewayStatus = (typeof GatewayStatus)[keyof typeof GatewayStatus];
export const GATEWAY_STATUS_VALUES = Object.values(GatewayStatus);

// Admin kullanici rolu
export const AdminRole = {
  SuperAdmin: 'superadmin',
  Admin: 'admin',
  Support: 'support',
  Observer: 'observer',
} as const;
export type AdminRole = (typeof AdminRole)[keyof typeof AdminRole];
export const ADMIN_ROLE_VALUES = Object.values(AdminRole);

// Denetim gunlugu aksiyon tipi
export const AuditAction = {
  PartnerApproved: 'partner_approved',
  PartnerSuspended: 'partner_suspended',
  DeviceAssigned: 'device_assigned',
  DeviceUnassigned: 'device_unassigned',
  DeviceDeleted: 'device_deleted',
  ApiKeyRegenerated: 'apikey_regenerated',
  FirmwareDeployed: 'firmware_deployed',
  FirmwareRolloutCancelled: 'firmware_rollout_cancelled',
  AdminCreated: 'admin_created',
  AdminUpdated: 'admin_updated',
  AdminDeleted: 'admin_deleted',
  SettingsChanged: 'settings_changed',
} as const;
export type AuditAction = (typeof AuditAction)[keyof typeof AuditAction];
export const AUDIT_ACTION_VALUES = Object.values(AuditAction);

// Webhook teslimat durumu
export const WebhookDeliveryStatus = {
  Success: 'success',
  Failed: 'failed',
  Pending: 'pending',
} as const;
export type WebhookDeliveryStatus = (typeof WebhookDeliveryStatus)[keyof typeof WebhookDeliveryStatus];
export const WEBHOOK_DELIVERY_STATUS_VALUES = Object.values(WebhookDeliveryStatus);

// Alarm tipi
export const AlarmType = {
  HighTemperature: 'high_temperature',
  LowTemperature: 'low_temperature',
  HighHeartRate: 'high_heart_rate',
  LowHeartRate: 'low_heart_rate',
  LowBattery: 'low_battery',
  CoverOpen: 'cover_open',
} as const;
export type AlarmType = (typeof AlarmType)[keyof typeof AlarmType];
export const ALARM_TYPE_VALUES = Object.values(AlarmType);

// Alarm durumu
export const AlarmStatus = {
  Active: 'active',
  Resolved: 'resolved',
} as const;
export type AlarmStatus = (typeof AlarmStatus)[keyof typeof AlarmStatus];
export const ALARM_STATUS_VALUES = Object.values(AlarmStatus);

// Hayvan durumu
export const AnimalStatus = {
  Active: 'active',
  Sick: 'sick',
  Sold: 'sold',
  Dead: 'dead',
} as const;
export type AnimalStatus = (typeof AnimalStatus)[keyof typeof AnimalStatus];
export const ANIMAL_STATUS_VALUES = Object.values(AnimalStatus);

// Hayvan cinsiyeti
export const AnimalGender = {
  Female: 'female',
  Male: 'male',
} as const;
export type AnimalGender = (typeof AnimalGender)[keyof typeof AnimalGender];
export const ANIMAL_GENDER_VALUES = Object.values(AnimalGender);
