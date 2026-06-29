# OTA Modülü

## Amaç

Saha cihazlarının **firmware güncelleme** döngüsü: güncelleme kontrolü (polling), firmware indirme ve kurulum onayı (ack). Admin rollout ve firmware deposu [Admin modülünde](../admin/README.md).

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Devices](../devices/README.md) | `deviceCode`, `updatePolicy`, `updateChannel`, `hardwareType`, `bootloaderVersion` |
| [Admin](../admin/README.md) | `FirmwareVersion`, `FirmwareRollout`, `FirmwareUpdateRecord` |
| ConfigProfile | OTA ile ilgili değil (runtime config ayrı) |

## Veri Modeli

- **FirmwareVersion** — binary, `version`, `channel`, `supportedHardware[]`, `minimumBootloader`
- **FirmwareRollout** — hedef (`devices`, `firms`, `tags`, …), zamanlama
- **FirmwareUpdateRecord** — cihaz başına güncelleme denemesi (`attempt`)

## Akış

```mermaid
sequenceDiagram
  participant Dev as Cihaz
  participant OTA as OtaController
  participant OS as OtaService
  participant FS as AdminFirmwareService

  Dev->>OTA: POST /ota/check
  OS->>FS: eligibility + pending rollout
  OTA-->>Dev: updateAvailable, downloadUrl, version

  Dev->>OTA: GET /ota/firmware/:id/download
  Dev->>OTA: POST /ota/ack
  OS->>OS: FirmwareUpdateRecord + Device version güncelle
```

## Endpoint'ler

**Kimlik doğrulama yok** — cihaz `deviceCode` ile tanınır (saha güvenliği ayrı katmanda).

| Method | Path | Açıklama |
|--------|------|----------|
| `POST` | `/api/ota/check` | Güncelleme var mı? (birincil) |
| `GET` | `/api/ota/check?deviceCode=&version=` | Legacy polling (deprecated) |
| `GET` | `/api/ota/firmware/:id/download` | Firmware binary indir |
| `POST` | `/api/ota/ack` | Kurulum sonucu (birincil) |
| `GET` | `/api/ota/ack?deviceCode=&version=&success=` | Legacy ack (deprecated) |

### POST `/api/ota/check` — `OtaCheckDto`

```json
{
  "deviceCode": "string",
  "firmwareVersion": "string",
  "hardwareType": "string?",
  "bootloaderVersion": "string?",
  "channel": "stable|beta?"
}
```

**Response `data` (örnek):**

```json
{
  "updateAvailable": true,
  "version": "1.2.0",
  "downloadUrl": "/api/ota/firmware/{firmwareId}/download",
  "releaseNote": "..."
}
```

### POST `/api/ota/ack` — `OtaAckDto`

```json
{
  "deviceCode": "string",
  "version": "string",
  "success": true
}
```

## Eligibility Kuralları

1. `updatePolicy` — `ota` veya `force_ota` olmalı (`disabled` / `manual` → güncelleme yok)
2. `supportedHardware` — cihaz donanımı uyumlu olmalı
3. `minimumBootloader` — bootloader sürümü yeterli olmalı
4. Aktif rollout veya pending `FirmwareUpdateRecord`

## Admin Tarafı

Firmware yükleme, rollout oluşturma: [Admin README — OTA & Firmware](../admin/README.md#ota--firmware)
