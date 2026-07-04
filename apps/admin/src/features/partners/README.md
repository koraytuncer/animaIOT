# Partners Feature

## Amaç

**Partner (company)** yaşam döngüsü: listeleme, onay, API anahtarı, cihaz atama/geri alma, partner varsayılan config şablonu.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Devices](../devices/README.md) | Atama, unassign, cihaz tablosu |
| [API Partners (admin)](../../../../api/src/modules/partners/README.md) | `/admin/partners/*` |
| [API Partners](../../../../api/src/modules/partners/README.md) | Partner tarafı (referans) |

## Route'lar

| Path | Container |
|------|-----------|
| `/partners` | `PartnersContainer` |
| `/partners/:id` | `PartnerDetailContainer` |

## Klasör Yapısı

```
partners/
├── containers/PartnersContainer.tsx, PartnerDetailContainer.tsx
├── components/
│   ├── PartnerColumns.tsx, PartnerInfoCard.tsx, PartnerStatusBadge.tsx
│   ├── AssignDevicesSheet.tsx
│   └── PartnerConfigTemplateForm.tsx
├── hooks/usePartners.ts
├── services/partnersService.ts
├── schemas/partnerSchema.ts
└── types/partnerTypes.ts
```

## Akış

```mermaid
flowchart TD
  L[PartnersContainer liste] --> D[PartnerDetailContainer]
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
| `getAll` | `GET` | `/api/admin/partners` |
| `getById` | `GET` | `/api/admin/partners/:id` |
| `approve` | `POST` | `/api/admin/partners/:id/approve` |
| `update` | `PUT` | `/api/admin/partners/:id` |
| `updateConfigTemplate` | `PUT` | `/api/admin/partners/:id` (`deviceDefaults`) |
| `regenerateApiKey` | `POST` | `/api/admin/partners/:id/apikey` |
| `assignDevices` | `POST` | `/api/admin/partners/:id/assign-devices` |

## Ana Bileşenler

- **PartnersContainer** — `DataTable`, durum badge, detay linki
- **PartnerDetailContainer** — sekmeler: bilgi, cihazlar, config şablonu
- **AssignDevicesSheet** — atanmamış cihazlardan çoklu seçim
- **PartnerConfigTemplateForm** — yeni cihazlara uygulanacak `deviceDefaults`

## React Query Hooks

`usePartners`, `usePartnerDetail`, `useApprovePartner`, `useAssignDevicesToPartner`, `useRegenerateApiKey`, `useUpdatePartner`, `useUpdatePartnerConfig`

## İş Kuralları

- Onay öncesi `PartnerStatus.Pending` badge gösterilir.
- API key yenileme onay dialog'u ile korunur.
- Cihaz unassign [Devices](../devices/README.md) `unassignFromPartner` kullanır.
