# Devices Feature

## Amaç

Çiftlik **cihaz** yönetimi ve hayvana **atama** (assignment). Bireysel kullanıcı perspektifi; admin envanter ayrı ([Admin panel](../../../admin/README.md)).

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Farms](../farms/README.md) | `farmId` scope |
| [Animals](../animals/README.md) | `AssignDeviceDialog` hayvan seçimi |
| [API Devices](../../../../api/src/modules/devices/README.md) | `/devices` |
| [API Assignments](../../../../api/src/modules/assignments/README.md) | `/assignments` |

## Route

| Path | Container |
|------|-----------|
| `/devices` | `DevicesContainer` |

## Klasör Yapısı

```
devices/
├── containers/DevicesContainer.tsx
├── components/
│   ├── DeviceColumns.tsx, DeviceFormDialog.tsx
│   ├── DeviceStatusBadge.tsx, AssignDeviceDialog.tsx
├── hooks/useDevices.ts
├── services/
│   ├── devicesService.ts
│   └── assignmentsService.ts
├── schemas/deviceSchema.ts
└── types/deviceTypes.ts
```

## Akış

```mermaid
sequenceDiagram
  participant DC as DevicesContainer
  participant AD as AssignDeviceDialog
  participant AS as assignmentsService

  DC->>DC: CRUD device
  DC->>AD: Hayvana ata
  AD->>AS: POST /assignments
  Note over AS: Önceki aktif assignment kapanır
  DC->>AS: PUT /assignments/:id/end
```

## API Eşlemesi — devicesService

| Metod | HTTP | Endpoint |
|-------|------|----------|
| `getAll` | `GET` | `/api/devices?farmId=` |
| `create` | `POST` | `/api/devices` |
| `update` | `PUT` | `/api/devices/:id` |
| `remove` | `DELETE` | `/api/devices/:id` |

## API Eşlemesi — assignmentsService

| Metod | HTTP | Endpoint |
|-------|------|----------|
| `create` | `POST` | `/api/assignments` |
| `getActive` | `GET` | `/api/assignments/active` |
| `end` | `PUT` | `/api/assignments/:id/end` |

## Ana Bileşenler

- **DevicesContainer** — tablo, CRUD dialog
- **DeviceFormDialog** — yeni cihaz; `form.reset` dialog açılırken (`useEffect` + `open`)
- **AssignDeviceDialog** — aktif atamalar + yeni atama
- **DeviceStatusBadge** — cihaz durumu

## İş Kuralları

- Cihaz oluştururken `farmId` zorunlu (aktif çiftlikten).
- Atama sonlandırma `end` endpoint'i ile.
- i18n: `devices` namespace
