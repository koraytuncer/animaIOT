# Admin Modülü

## Amaç

**Sistem yöneticisi** panelinin backend'i: firma onayı, cihaz envanteri, konfigürasyon profilleri, firmware deposu ve rollout, destek talepleri, admin kullanıcıları, webhook'lar, SMTP/sistem ayarları, gateway'ler ve denetim logları.

Tüm endpoint'ler: `JWT` + `AccountType.Admin` (`RolesGuard`).

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Auth](../auth/README.md) | Admin `login` |
| [Firms](../firms/README.md) | Firma onay, API key, cihaz atama |
| [Devices](../devices/README.md) | Cihaz şeması; admin tam CRUD |
| [Tickets](../tickets/README.md) | Admin talep yönetimi |
| [OTA](../ota/README.md) | Rollout sonrası cihaz polling |
| [Assignments](../assignments/README.md) | Unassign sırasında ilişki |
| [Telemetry](../telemetry/README.md) | Gateway MQTT köprüsü (opsiyonel) |

## Servis Katmanı

| Servis | Sorumluluk |
|--------|------------|
| `AdminService` | Firma + cihaz operasyonları |
| `AdminFirmwareService` | Firmware, rollout, eligibility |
| `AdminConfigProfilesService` | Runtime config şablonları |
| `AdminUsersService` | Admin ekip kullanıcıları |
| `AdminAuditService` | Denetim logları |
| `AdminWebhooksService` | Outbound webhook |
| `AdminSettingsService` | Sistem + SMTP |
| `AdminGatewaysService` | MQTT gateway kayıtları |
| `TicketsService` | Admin ticket güncelleme |

## Genel Akış

```mermaid
flowchart TB
  subgraph onboarding [Firma Onboarding]
    R[Firma kayıt] --> P[pending]
    P --> AP[POST /admin/firms/:id/approve]
    AP --> AD[POST /admin/firms/:id/assign-devices]
  end

  subgraph iot [IoT Yaşam Döngüsü]
    CD[POST /admin/devices] --> CP[Config profile / snapshot]
    CP --> RO[POST /admin/firmware/:id/rollout]
    RO --> OTA[POST /ota/check cihazda]
  end
```

---

## Firmalar

| Method | Path | Body | Açıklama |
|--------|------|------|----------|
| `GET` | `/api/admin/firms` | — | Tüm firmalar |
| `GET` | `/api/admin/firms/:id` | — | Firma detay |
| `POST` | `/api/admin/firms/:id/approve` | — | Onayla (`active`) |
| `PUT` | `/api/admin/firms/:id` | `UpdateFirmDto` | Durum, webhook, deviceDefaults |
| `POST` | `/api/admin/firms/:id/apikey` | — | API key yenile |
| `POST` | `/api/admin/firms/:id/assign-devices` | `{ deviceIds[] }` | Cihaz ata |

**UpdateFirmDto:** `status`, `webhookUrl`, `deviceDefaults`

Detay: [Firms modülü](../firms/README.md)

---

## Cihazlar

| Method | Path | Body | Açıklama |
|--------|------|------|----------|
| `GET` | `/api/admin/devices` | — | Tüm cihazlar |
| `POST` | `/api/admin/devices` | `AdminCreateDeviceDto` | Tek cihaz oluştur |
| `POST` | `/api/admin/devices/bulk` | `AdminBulkCreateDeviceDto` | Toplu oluştur |
| `PUT` | `/api/admin/devices/bulk-config` | `BulkDeviceConfigDto` | Toplu config |
| `GET` | `/api/admin/devices/:id` | — | Detay |
| `PUT` | `/api/admin/devices/:id` | `AdminUpdateDeviceDto` | Metadata güncelle |
| `DELETE` | `/api/admin/devices/:id` | — | Sil |
| `PUT` | `/api/admin/devices/:id/config` | `DeviceConfigDto` | Runtime config (`applyMode`: assign/snapshot) |
| `POST` | `/api/admin/devices/:id/firmware` | `FirmwareUpdateDto` | Manuel firmware atama |
| `POST` | `/api/admin/devices/:id/unassign` | `UnassignDeviceDto` | Firmadan geri al |

**Önemli alanlar (`AdminUpdateDeviceDto`):** `updatePolicy`, `updateChannel`, `hardwareType`, `bootloaderVersion`, `status`, `assignedToFirmId`

**DeviceConfigDto:** `configProfileId?`, `applyMode` (`assign` \| `snapshot`), `mqtt`, `payload`, `retry`, `timeoutSec`

Detay: [Devices modülü](../devices/README.md)

---

## Konfigürasyon Profilleri

Runtime MQTT/payload ayar şablonları. OTA alanları **yok** (firmware ayrı katman).

| Method | Path | Body |
|--------|------|------|
| `GET` | `/api/admin/config-profiles` | — |
| `GET` | `/api/admin/config-profiles/:id` | — |
| `POST` | `/api/admin/config-profiles` | `CreateConfigProfileDto` |
| `PUT` | `/api/admin/config-profiles/:id` | `UpdateConfigProfileDto` |
| `DELETE` | `/api/admin/config-profiles/:id` | — |

**CreateConfigProfileDto:** `name`, `description?`, `mqtt`, `payload`, `retry`, `timeoutSec`, `protocol`, `targetType`, …

Cihaza uygulama: `PUT /admin/devices/:id/config` ile `applyMode`:
- `assign` — profile referansı (`configSource: profile`)
- `snapshot` — değerler cihaza kopyalanır (`configSource: snapshot`)

---

## OTA & Firmware

| Method | Path | Body / Query | Açıklama |
|--------|------|--------------|----------|
| `GET` | `/api/admin/firmware` | — | Sürüm listesi |
| `GET` | `/api/admin/firmware/:id` | — | Metadata |
| `GET` | `/api/admin/firmware/:id/download` | — | Binary stream |
| `GET` | `/api/admin/firmware/:id/devices` | — | Bu sürümdeki cihazlar |
| `POST` | `/api/admin/firmware` | `multipart: file + FirmwareUploadDto` | Yükle |
| `DELETE` | `/api/admin/firmware/:id` | — | Sil |
| `POST` | `/api/admin/firmware/:id/rollout` | `FirmwareRolloutDto` | Rollout başlat |

**FirmwareUploadDto:** `version`, `hardwareType`, `releaseNote?`, `channel?`, `supportedHardware[]?`, `minimumBootloader?`

**FirmwareRolloutDto:** `targetType` (`devices`, `firms`, `hardware`, `config_profile`, `device_group`), `target` (`deviceIds`, `firmIds`, `hardwareType`, `configProfileId`, `deviceGroupId`), `scheduleType`, `scheduledAt?`

Rollout sonrası cihazlar [OTA](../ota/README.md) `POST /ota/check` ile güncellemeyi alır.

**FirmwareVersion şeması:** `version`, `channel`, `supportedHardware[]`, `minimumBootloader`, `filePath`, `size`

---

## Destek Talepleri

| Method | Path | Body |
|--------|------|------|
| `GET` | `/api/admin/tickets` | — |
| `PUT` | `/api/admin/tickets/:id` | `UpdateTicketDto` |

Firma tarafı: [Tickets modülü](../tickets/README.md)

---

## Denetim Logları

| Method | Path | Query |
|--------|------|-------|
| `GET` | `/api/admin/audit-logs` | `action`, `adminUserId`, `from`, `to` |

Admin işlemleri `AdminAuditService` ile kaydedilir.

---

## Admin Kullanıcıları (Ekip)

| Method | Path | Body |
|--------|------|------|
| `GET` | `/api/admin/users` | — |
| `GET` | `/api/admin/users/:id` | — |
| `POST` | `/api/admin/users` | `CreateAdminUserDto` |
| `PUT` | `/api/admin/users/:id` | `UpdateAdminUserDto` |
| `DELETE` | `/api/admin/users/:id` | — |

**CreateAdminUserDto:** `email`, `password`, `firstName`, `lastName`, `role` (`super_admin`, `operator`, …)

Giriş: [Auth](../auth/README.md) `POST /auth/login`

---

## Webhook'lar

| Method | Path | Açıklama |
|--------|------|----------|
| `GET` | `/api/admin/webhooks` | Liste |
| `GET` | `/api/admin/webhooks/:id` | Detay |
| `POST` | `/api/admin/webhooks` | Oluştur |
| `PUT` | `/api/admin/webhooks/:id` | Güncelle |
| `DELETE` | `/api/admin/webhooks/:id` | Sil |
| `GET` | `/api/admin/webhooks/:id/deliveries` | Teslimat geçmişi |
| `POST` | `/api/admin/webhooks/:id/test` | Test isteği |

---

## Sistem Ayarları

| Method | Path | Body |
|--------|------|------|
| `GET` | `/api/admin/settings` | — |
| `PUT` | `/api/admin/settings` | `UpdateSystemSettingsDto` |
| `GET` | `/api/admin/settings/smtp` | — |
| `PUT` | `/api/admin/settings/smtp` | `UpdateSmtpSettingsDto` |
| `POST` | `/api/admin/settings/smtp/test` | — |

---

## Gateway'ler

MQTT veya edge gateway kayıtları ([Telemetry](../telemetry/README.md) ile ilişkili).

| Method | Path | Body |
|--------|------|------|
| `GET` | `/api/admin/gateways` | — |
| `GET` | `/api/admin/gateways/:id` | — |
| `POST` | `/api/admin/gateways` | `CreateGatewayDto` |
| `PUT` | `/api/admin/gateways/:id` | `UpdateGatewayDto` |
| `DELETE` | `/api/admin/gateways/:id` | — |

---

## İş Kuralları (özet)

1. Admin JWT olmadan erişim yok.
2. Cihaz `deviceCode` global benzersiz.
3. `updatePolicy` + rollout + hardware uyumu → OTA eligibility.
4. Config profile OTA'dan bağımsız; yalnızca runtime iletişim ayarları.
5. Firma onayı olmadan operasyonel kullanım kısıtlı olabilir.
6. Firmware silme aktif rollout/cihaz bağımlılığına göre engellenebilir.

## Dosya Referansları

- Controller: `admin.controller.ts`
- DTO: `admin.dto.ts`, `admin-new.dto.ts`
- Firmware: `admin-firmware.service.ts`, `firmware-rollout.helper.ts`
- Config: `admin-config-profiles.service.ts`, `device-config.service.ts`
