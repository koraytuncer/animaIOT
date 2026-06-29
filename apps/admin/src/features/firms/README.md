# Firms Feature

## Amaç

**Firma (company)** yaşam döngüsü: listeleme, onay, API anahtarı, cihaz atama/geri alma, firma varsayılan config şablonu.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Devices](../devices/README.md) | Atama, unassign, cihaz tablosu |
| [API Admin](../../../../api/src/modules/admin/README.md#firmalar) | `/admin/firms/*` |
| [API Firms](../../../../api/src/modules/firms/README.md) | Firma tarafı (referans) |

## Route'lar

| Path | Container |
|------|-----------|
| `/firms` | `FirmsContainer` |
| `/firms/:id` | `FirmDetailContainer` |

## Klasör Yapısı

```
firms/
├── containers/FirmsContainer.tsx, FirmDetailContainer.tsx
├── components/
│   ├── FirmColumns.tsx, FirmInfoCard.tsx, FirmaStatusBadge.tsx
│   ├── AssignDevicesSheet.tsx
│   └── FirmConfigTemplateForm.tsx
├── hooks/useFirms.ts
├── services/firmsService.ts
├── schemas/firmSchema.ts
└── types/firmTypes.ts
```

## Akış

```mermaid
flowchart TD
  L[FirmsContainer liste] --> D[FirmDetailContainer]
  D --> A{status pending?}
  A -->|Evet| AP[Onayla]
  AP --> AD[Cihaz ata sheet]
  D --> RK[API key yenile]
  D --> CF[deviceDefaults config]
  D --> UA[Cihaz unassign]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getAll` | `GET` | `/api/admin/firms` |
| `getById` | `GET` | `/api/admin/firms/:id` |
| `approve` | `POST` | `/api/admin/firms/:id/approve` |
| `update` | `PUT` | `/api/admin/firms/:id` |
| `updateConfigTemplate` | `PUT` | `/api/admin/firms/:id` (`deviceDefaults`) |
| `regenerateApiKey` | `POST` | `/api/admin/firms/:id/apikey` |
| `assignDevices` | `POST` | `/api/admin/firms/:id/assign-devices` |

## Ana Bileşenler

- **FirmsContainer** — `DataTable`, durum badge, detay linki
- **FirmDetailContainer** — sekmeler: bilgi, cihazlar, config şablonu
- **AssignDevicesSheet** — atanmamış cihazlardan çoklu seçim
- **FirmConfigTemplateForm** — yeni cihazlara uygulanacak `deviceDefaults`

## React Query Hooks

`useFirms`, `useFirmDetail`, `useApproveFirm`, `useAssignDevicesToFirm`, `useRegenerateApiKey`, `useUpdateFirm`, `useUpdateFirmConfig`

## İş Kuralları

- Onay öncesi `FirmaStatus.Pending` badge gösterilir.
- API key yenileme onay dialog'u ile korunur.
- Cihaz unassign [Devices](../devices/README.md) `unassignFromFirm` kullanır.
