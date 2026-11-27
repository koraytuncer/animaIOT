import {
  PartnerStatus,
  DeviceStatus,
  DeviceProtocol,
  DeviceTargetType,
  FirmwareMode,
  UpdatePolicy,
  UpdateChannel,
  ConfigSource,
  TicketStatus,
  TicketPriority,
  UnassignReason,
  FirmwareUpdateStatus,
  GatewayStatus,
  AdminRole,
  AuditAction,
  WebhookDeliveryStatus,
} from '@repo/types';

// Admin paneli i18n kullanmaz — enum etiketleri burada düz Türkçe tutulur.

export const PARTNER_STATUS_LABEL: Record<PartnerStatus, string> = {
  [PartnerStatus.Pending]: 'Onay Bekliyor',
  [PartnerStatus.Active]: 'Aktif',
  [PartnerStatus.Suspended]: 'Askıda',
};

export const DEVICE_STATUS_LABEL: Record<DeviceStatus, string> = {
  [DeviceStatus.Online]: 'Çevrimiçi',
  [DeviceStatus.Offline]: 'Çevrimdışı',
  [DeviceStatus.Unknown]: 'Bilinmiyor',
};

export const DEVICE_PROTOCOL_LABEL: Record<DeviceProtocol, string> = {
  [DeviceProtocol.Http]: 'HTTP',
  [DeviceProtocol.Https]: 'HTTPS',
  [DeviceProtocol.Mqtt]: 'MQTT',
  [DeviceProtocol.Lora]: 'LoRa',
};

export const DEVICE_TARGET_TYPE_LABEL: Record<DeviceTargetType, string> = {
  [DeviceTargetType.Http]: 'HTTP',
  [DeviceTargetType.Mqtt]: 'MQTT',
};

export const FIRMWARE_MODE_LABEL: Record<FirmwareMode, string> = {
  [FirmwareMode.Manual]: 'Manuel',
  [FirmwareMode.Ota]: 'OTA',
};

export const UPDATE_POLICY_LABEL: Record<UpdatePolicy, string> = {
  [UpdatePolicy.Disabled]: 'Kapalı',
  [UpdatePolicy.Manual]: 'Manuel (USB)',
  [UpdatePolicy.Ota]: 'OTA (Uzaktan Güncelleme)',
};

export const CONFIG_SOURCE_LABEL: Record<ConfigSource, string> = {
  [ConfigSource.Profile]: 'Canlı profil',
  [ConfigSource.Snapshot]: 'Snapshot (kopya)',
  [ConfigSource.Manual]: 'Manuel ayar',
};

export const UPDATE_CHANNEL_LABEL: Record<UpdateChannel, string> = {
  [UpdateChannel.Stable]: 'Stable',
  [UpdateChannel.Beta]: 'Beta',
  [UpdateChannel.Dev]: 'Dev',
};

export const TICKET_STATUS_LABEL: Record<TicketStatus, string> = {
  [TicketStatus.Open]: 'Açık',
  [TicketStatus.InProgress]: 'İşlemde',
  [TicketStatus.Resolved]: 'Çözüldü',
  [TicketStatus.Closed]: 'Kapandı',
};

export const TICKET_PRIORITY_LABEL: Record<TicketPriority, string> = {
  [TicketPriority.Low]: 'Düşük',
  [TicketPriority.Normal]: 'Normal',
  [TicketPriority.High]: 'Yüksek',
};

export const UNASSIGN_REASON_LABEL: Record<UnassignReason, string> = {
  [UnassignReason.AnimalSold]: 'Hayvan satıldı',
  [UnassignReason.AnimalDied]: 'Hayvan öldü',
  [UnassignReason.DeviceFaulty]: 'Cihaz arızalı',
  [UnassignReason.Other]: 'Diğer',
};

export const FIRMWARE_UPDATE_STATUS_LABEL: Record<FirmwareUpdateStatus, string> = {
  [FirmwareUpdateStatus.Pending]: 'Bekliyor',
  [FirmwareUpdateStatus.InProgress]: 'Güncelleniyor',
  [FirmwareUpdateStatus.Success]: 'Başarılı',
  [FirmwareUpdateStatus.Failed]: 'Başarısız',
  [FirmwareUpdateStatus.Cancelled]: 'İptal Edildi',
};

export const GATEWAY_STATUS_LABEL: Record<GatewayStatus, string> = {
  [GatewayStatus.Online]: 'Çevrimiçi',
  [GatewayStatus.Offline]: 'Çevrimdışı',
  [GatewayStatus.Maintenance]: 'Bakımda',
};

export const ADMIN_ROLE_LABEL: Record<AdminRole, string> = {
  [AdminRole.SuperAdmin]: 'Süper Admin',
  [AdminRole.Admin]: 'Yönetici',
  [AdminRole.Support]: 'Destek',
  [AdminRole.Observer]: 'Gözlemci',
};

export const AUDIT_ACTION_LABEL: Record<AuditAction, string> = {
  [AuditAction.PartnerApproved]: 'Partner Onaylandı',
  [AuditAction.PartnerSuspended]: 'Partner Askıya Alındı',
  [AuditAction.DeviceAssigned]: 'Cihaz Atandı',
  [AuditAction.DeviceUnassigned]: 'Cihaz Ataması Kaldırıldı',
  [AuditAction.DeviceDeleted]: 'Cihaz Silindi',
  [AuditAction.ApiKeyRegenerated]: 'API Anahtarı Yenilendi',
  [AuditAction.FirmwareDeployed]: 'Firmware Dağıtıldı',
  [AuditAction.FirmwareRolloutCancelled]: 'Firmware Dağıtımı İptal Edildi',
  [AuditAction.AdminCreated]: 'Yönetici Oluşturuldu',
  [AuditAction.AdminUpdated]: 'Yönetici Güncellendi',
  [AuditAction.AdminDeleted]: 'Yönetici Silindi',
  [AuditAction.SettingsChanged]: 'Ayarlar Değiştirildi',
};

export const WEBHOOK_DELIVERY_STATUS_LABEL: Record<WebhookDeliveryStatus, string> = {
  [WebhookDeliveryStatus.Success]: 'Başarılı',
  [WebhookDeliveryStatus.Failed]: 'Başarısız',
  [WebhookDeliveryStatus.Pending]: 'Bekliyor',
};

export const HARDWARE_TYPES = ['STM32', 'STM32F4', 'ESP32', 'nRF52', 'ESP8266'] as const;
export type HardwareType = (typeof HARDWARE_TYPES)[number];
