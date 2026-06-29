# Firma Devices Feature

## Amaç

Firmaya **atanmış cihazları** görüntüleme: liste, detay, telemetri grid/chart. Salt okunur firma perspektifi (CRUD admin panelde).

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Firma Tickets](../firma-tickets/README.md) | Detaydan destek talebi açma |
| [Firma Auth](../firma-auth/README.md) | Firma oturumu |
| [API Firms](../../../../api/src/modules/firms/README.md) | `GET /firms/devices` |
| [Admin Devices](../../../admin/src/features/devices/README.md) | Cihaz atama kaynağı |

## Route'lar

| Path | Container |
|------|-----------|
| `/firma/devices` | `FirmaDevicesContainer` |
| `/firma/devices/:id` | `FirmaDeviceDetailContainer` |

Sidebar: `FirmaNavMain` — "Cihazlar"

## Klasör Yapısı

```
firma-devices/
├── containers/FirmaDevicesContainer.tsx, FirmaDeviceDetailContainer.tsx
├── components/
│   ├── FirmaDeviceColumns.tsx, FirmaDeviceStatusBadge.tsx
│   ├── FirmaTelemetryGrid.tsx, FirmaTelemetryChart.tsx
├── hooks/useFirmaDevices.ts
├── services/firmaDevicesService.ts
└── types/firmaDeviceTypes.ts
```

## Akış

```mermaid
flowchart LR
  L[FirmaDevicesContainer] --> D[FirmaDeviceDetailContainer]
  D --> TG[FirmaTelemetryGrid]
  D --> TC[FirmaTelemetryChart]
  D --> T[FirmaTicketsContainer state deviceId]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getAll` | `GET` | `/api/firms/devices` |
| `getDetail` | `GET` | `/api/firms/devices/:id` |

**Detay response:** cihaz metadata + bağlı hayvan (assignment varsa) + telemetri özeti

## Ana Bileşenler

- **FirmaDevicesContainer** — `DataTable`, detay navigasyonu
- **FirmaDeviceDetailContainer** — telemetri görselleştirme, destek talebi CTA
- **FirmaTelemetryGrid** / **FirmaTelemetryChart** — son okumalar

## İş Kuralları

- Yalnızca `assignedToFirmId` eşleşen cihazlar listelenir.
- Cihaz oluşturma/atama bu UI'da yok.
- i18n: `firma` namespace (`devices.*`)
