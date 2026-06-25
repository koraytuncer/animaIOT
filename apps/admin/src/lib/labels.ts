import {
  FirmaStatus,
  DeviceStatus,
  DeviceProtocol,
  DeviceTargetType,
  FirmwareMode,
  TicketStatus,
  TicketPriority,
  UnassignReason,
} from '@repo/types';

// Admin paneli i18n kullanmaz — enum etiketleri burada düz Türkçe tutulur.

export const FIRMA_STATUS_LABEL: Record<FirmaStatus, string> = {
  [FirmaStatus.Pending]: 'Onay Bekliyor',
  [FirmaStatus.Active]: 'Aktif',
  [FirmaStatus.Suspended]: 'Askıda',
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
