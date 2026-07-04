# Partner Devices Feature

## Amaç

Partnerya **atanmış cihazları** görüntüleme: liste, detay, telemetri grid/chart. Salt okunur partner perspektifi (CRUD admin panelde).

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Partner Tickets](../partner-tickets/README.md) | Detaydan destek talebi açma |
| [Partner Auth](../partner-auth/README.md) | Partner oturumu |
| [API Partners](../../../../api/src/modules/partners/README.md) | `GET /partners/devices` |
| [Admin Devices](../../../admin/src/features/devices/README.md) | Cihaz atama kaynağı |

## Route'lar

| Path | Container |
|------|-----------|
| `/partner/devices` | `PartnerDevicesContainer` |
| `/partner/devices/:id` | `PartnerDeviceDetailContainer` |

Sidebar: `PartnerNavMain` — "Cihazlar"

## Klasör Yapısı

```
partner-devices/
├── containers/PartnerDevicesContainer.tsx, PartnerDeviceDetailContainer.tsx
├── components/
│   ├── PartnerDeviceColumns.tsx, PartnerDeviceStatusBadge.tsx
│   ├── PartnerTelemetryGrid.tsx, PartnerTelemetryChart.tsx
├── hooks/usePartnerDevices.ts
├── services/partnerDevicesService.ts
└── types/partnerDeviceTypes.ts
```

## Akış

```mermaid
flowchart LR
  L[PartnerDevicesContainer] --> D[PartnerDeviceDetailContainer]
  D --> TG[PartnerTelemetryGrid]
  D --> TC[PartnerTelemetryChart]
  D --> T[PartnerTicketsContainer state deviceId]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getAll` | `GET` | `/api/partners/devices` |
| `getDetail` | `GET` | `/api/partners/devices/:id` |

**Detay response:** cihaz metadata + bağlı hayvan (assignment varsa) + telemetri özeti

## Ana Bileşenler

- **PartnerDevicesContainer** — `DataTable`, detay navigasyonu
- **PartnerDeviceDetailContainer** — telemetri görselleştirme, destek talebi CTA
- **PartnerTelemetryGrid** / **PartnerTelemetryChart** — son okumalar

## İş Kuralları

- Yalnızca `assignedToPartnerId` eşleşen cihazlar listelenir.
- Cihaz oluşturma/atama bu UI'da yok.
- i18n: `partner` namespace (`devices.*`)
