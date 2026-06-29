# Config Profiles Feature

## Amaç

Cihaz **runtime konfigürasyon şablonları** (MQTT, payload, retry, timeout, protokol). OTA alanları içermez; firmware ayrı [Firmware](../firmware/README.md) modülünde.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Devices](../devices/README.md) | Config uygulama |
| [Firmware](../firmware/README.md) | `DeviceConfigDialog` profil seçimi |
| [API Admin — Config Profiles](../../../../api/src/modules/admin/README.md#konfigürasyon-profilleri) | `/admin/config-profiles` |

## Route

| Path | Container |
|------|-----------|
| `/config-profiles` | `ConfigProfilesContainer` |

Sidebar: "Cihaz Profili"

## Klasör Yapısı

```
config-profiles/
├── containers/ConfigProfilesContainer.tsx
├── components/ConfigProfileFormSheet.tsx
├── hooks/useConfigProfiles.ts
├── services/configProfilesService.ts
└── types/configProfileTypes.ts
```

## Akış

```mermaid
flowchart LR
  CP[ConfigProfilesContainer] --> F[ConfigProfileFormSheet]
  F --> C[POST create]
  F --> U[PUT update]
  DD[DeviceConfigDialog] --> A[applyMode assign → profile ref]
  DD --> S[applyMode snapshot → kopyala]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getAll` | `GET` | `/api/admin/config-profiles` |
| `getById` | `GET` | `/api/admin/config-profiles/:id` |
| `create` | `POST` | `/api/admin/config-profiles` |
| `update` | `PUT` | `/api/admin/config-profiles/:id` |
| `remove` | `DELETE` | `/api/admin/config-profiles/:id` |

## Ana Bileşenler

- **ConfigProfilesContainer** — inline column tanımı, CRUD tablo
- **ConfigProfileFormSheet** — `profileName`, `description`, MQTT/payload/retry alanları

## Tipik Profil Alanları

`profileName`, `description`, `protocol`, `targetType`, `mqtt`, `payload`, `retry`, `timeoutSec`

## İş Kuralları

- Profil silinmeden önce bağlı cihaz kontrolü backend'de yapılabilir.
- Cihaza uygulama [Devices](../devices/README.md) veya `DeviceConfigDialog` üzerinden.
