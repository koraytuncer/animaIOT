# Firmware Feature

## Amaç

**OTA & firmware deposu**: binary yükleme, sürüm listesi, detay (rollout geçmişi, cihaz güncelleme kayıtları), indirme/silme. Ayrıca cihazlara config uygulama dialog'u (`DeviceConfigDialog`) bu feature altında.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Devices](../devices/README.md) | `DevicesContainer` config dialog import |
| [Config Profiles](../config-profiles/README.md) | Config atamada profil seçimi |
| [API Admin — Firmware](../../../../api/src/modules/admin/README.md#ota--firmware) | `/admin/firmware/*` |
| [API OTA](../../../../api/src/modules/ota/README.md) | Saha cihaz polling |

## Route'lar

| Path | Container |
|------|-----------|
| `/firmware` | `FirmwareContainer` |
| `/firmware/:id` | `FirmwareDetailContainer` |

## Klasör Yapısı

```
firmware/
├── containers/FirmwareContainer.tsx, FirmwareDetailContainer.tsx
├── components/
│   ├── FirmwareColumns.tsx, FirmwareUploadSheet.tsx
│   ├── FirmwareStatusBadge.tsx
│   └── DeviceConfigDialog.tsx    # devices feature ile paylaşılır
├── hooks/useFirmware.ts
├── services/firmwareService.ts
├── schemas/firmwareSchema.ts
└── types/firmwareTypes.ts
```

## Akış

```mermaid
flowchart TD
  FC[FirmwareContainer] --> UP[FirmwareUploadSheet]
  UP --> API[POST multipart /admin/firmware]
  FC --> FD[FirmwareDetailContainer]
  FD --> R[Rollout listesi read-only]
  FD --> H[Güncelleme geçmişi]
  DC[DeviceConfigDialog] --> CFG[PUT /admin/devices/:id/config]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getAll` | `GET` | `/api/admin/firmware` |
| `getById` | `GET` | `/api/admin/firmware/:id` |
| `upload` | `POST` | `/api/admin/firmware` (multipart: `file`, `version`, `hardwareType`, …) |
| `remove` | `DELETE` | `/api/admin/firmware/:id` |
| `download` | `GET` | `/api/admin/firmware/:id/download` |
| `createRollout` | `POST` | `/api/admin/firmware/:firmwareId/rollout` |

## Ana Bileşenler

- **FirmwareContainer** — tablo, yükleme sheet, silme
- **FirmwareUploadSheet** — dosya + metadata formu (`firmwareUploadSchema`)
- **FirmwareDetailContainer** — metadata sidebar, rollout listesi, `FirmwareUpdateRecord` geçmişi
- **DeviceConfigDialog** — tek/çoklu cihaz, `applyMode` (assign/snapshot), profil veya manuel alanlar

## React Query Hooks

`useFirmwareList`, `useFirmwareDetail`, `useUploadFirmware`, `useDeleteFirmware`, `useCreateRollout`

## İş Kuralları

- Upload `multipart/form-data` zorunlu.
- `useCreateRollout` hook mevcut; rollout oluşturma UI henüz ayrı sheet olarak eklenmemiş olabilir — API hazır.
- Silme aktif rollout/cihaz bağımlılığında backend tarafından engellenebilir.
