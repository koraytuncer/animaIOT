/**
 * Sistem genelinde paylaşılan enum'lar — tek kaynak.
 *
 * Her enum const-object + ayni isimli union type olarak tanimlanir:
 *   - Runtime deger (mongoose `enum`, class-validator `@IsEnum`, Object.values)
 *   - Tip (frontend ve backend tip guvenligi)
 *
 * `<NAME>_VALUES` dizileri mongoose/validator ve UI select'leri icin hazir liste verir.
 */

// Kullanici hesap tipi
export const AccountType = {
  Individual: 'individual',
  Company: 'company',
  Admin: 'admin',
} as const;
export type AccountType = (typeof AccountType)[keyof typeof AccountType];
export const ACCOUNT_TYPE_VALUES = Object.values(AccountType);

// Firma onay/durum
export const FirmaStatus = {
  Pending: 'pending',
  Active: 'active',
  Suspended: 'suspended',
} as const;
export type FirmaStatus = (typeof FirmaStatus)[keyof typeof FirmaStatus];
export const FIRMA_STATUS_VALUES = Object.values(FirmaStatus);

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
  ForceOta: 'force_ota',
} as const;
export type UpdatePolicy = (typeof UpdatePolicy)[keyof typeof UpdatePolicy];
export const UPDATE_POLICY_VALUES = Object.values(UpdatePolicy);

/** OTA polling ile guncelleme alabilir mi */
export function isOtaUpdatePolicy(policy: UpdatePolicy): boolean {
  return policy === UpdatePolicy.Ota || policy === UpdatePolicy.ForceOta;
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
  Firms: 'firms',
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
  FirmApproved: 'firm_approved',
  FirmSuspended: 'firm_suspended',
  DeviceAssigned: 'device_assigned',
  DeviceUnassigned: 'device_unassigned',
  DeviceDeleted: 'device_deleted',
  ApiKeyRegenerated: 'apikey_regenerated',
  FirmwareDeployed: 'firmware_deployed',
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

