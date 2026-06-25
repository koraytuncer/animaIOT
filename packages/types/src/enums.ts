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

// Firmware guncelleme modu
export const FirmwareMode = {
  Manual: 'manual',
  Ota: 'ota',
} as const;
export type FirmwareMode = (typeof FirmwareMode)[keyof typeof FirmwareMode];
export const FIRMWARE_MODE_VALUES = Object.values(FirmwareMode);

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
