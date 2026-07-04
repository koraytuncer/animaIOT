# Devices Feature

## Amaç

Admin **cihaz envanteri**: oluşturma (tek/toplu), düzenleme, silme, detay görüntüleme, partnerdan geri alma. Config dialog [Firmware](../firmware/README.md) feature'ından paylaşılır.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Partners](../partners/README.md) | Partner detayında cihaz tablosu, atama |
| [Firmware](../firmware/README.md) | `DeviceConfigDialog`, manuel firmware |
| [Config Profiles](../config-profiles/README.md) | Config atama seçenekleri |
| [API Devices](../../../../api/src/modules/devices/README.md) | `/admin/devices/*` |

## Route

| Path | Container |
|------|-----------|
| `/devices` | `DevicesContainer` |

## Klasör Yapısı

```
devices/
├── containers/DevicesContainer.tsx
├── components/
│   ├── DeviceColumns.tsx, DeviceFormSheet.tsx
│   ├── DeviceDetailDialog.tsx, DeviceStatusBadge.tsx
├── hooks/useDevices.ts
├── services/devicesService.ts
├── schemas/deviceSchema.ts
└── types/deviceTypes.ts
```

## Akış

```mermaid
sequenceDiagram
  participant DC as DevicesContainer
  participant FS as DeviceFormSheet
  participant API as devicesService
  participant CFG as DeviceConfigDialog

  DC->>FS: Yeni / Düzenle
  FS->>API: create / update / bulkCreate
  DC->>CFG: Toplu veya tek config
  CFG->>API: updateConfig / bulkUpdateConfig
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getAll` | `GET` | `/api/admin/devices` |
| `getById` | `GET` | `/api/admin/devices/:id` |
| `create` | `POST` | `/api/admin/devices` |
| `bulkCreate` | `POST` | `/api/admin/devices/bulk` |
| `update` | `PUT` | `/api/admin/devices/:id` |
| `remove` | `DELETE` | `/api/admin/devices/:id` |
| `updateConfig` | `PUT` | `/api/admin/devices/:id/config` |
| `updateFirmware` | `POST` | `/api/admin/devices/:id/firmware` |
| `unassignFromPartner` | `POST` | `/api/admin/devices/:id/unassign` |
| `bulkUpdateConfig` | `PUT` | `/api/admin/devices/bulk-config` |

## Ana Bileşenler

- **DevicesContainer** — tablo, toplu silme, config sheet tetikleyici
- **DeviceFormSheet** — tek kayıt + bulk prefix modu
- **DeviceDetailDialog** — `updatePolicy`, `configSource`, firmware bilgisi
- **DeviceColumns** — partner detayında yeniden kullanılır (`onDetail`, `onUnassign`)

## React Query Hooks

`useDevices`, `useDevice`, `useUnassignedDevices`, `useCreateDevice`, `useBulkCreateDevice`, `useUpdateDevice`, `useDeleteDevice`, `useUnassignDeviceFromPartner`

## İş Kuralları

- `deviceCode` zorunlu ve benzersiz.
- Config uygulama `applyMode`: `assign` (profil referansı) veya `snapshot` (kopyala).
- Silme `ConfirmDialog` ile onaylanır.
