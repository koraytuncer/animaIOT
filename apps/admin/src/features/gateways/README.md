# Gateways Feature

## Amaç

**MQTT / edge gateway** kayıtlarının yönetimi: liste, detay, CRUD. Telemetri ingestion için altyapı bileşeni ([API Telemetry](../../../../api/src/modules/telemetry/README.md)).

## Durum

> **Route devre dışı** — `AppRoutes.tsx` ve `NavMain.tsx` içinde yorum satırında (`TODO: Gateway modülü aktif edilecek`). Kod hazır, menüye eklenmemiş.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [API Admin — Gateways](../../../../api/src/modules/admin/README.md#gatewayler) | `/admin/gateways` |
| [Telemetry API](../../../../api/src/modules/telemetry/README.md) | MQTT consumer |

## Route'lar (planlanan)

| Path | Container |
|------|-----------|
| `/gateways` | `GatewaysContainer` |
| `/gateways/:id` | `GatewayDetailContainer` |

## Klasör Yapısı

```
gateways/
├── containers/GatewaysContainer.tsx, GatewayDetailContainer.tsx
├── components/
│   ├── GatewayColumns.tsx, GatewayStatusBadge.tsx
│   └── SignalQualityIndicator.tsx
├── hooks/useGateways.ts
├── services/gatewaysService.ts
├── schemas/gatewaySchema.ts
└── types/gatewayTypes.ts
```

## Akış

```mermaid
flowchart LR
  GC[GatewaysContainer] --> CRUD[/admin/gateways CRUD]
  GD[GatewayDetailContainer] --> DET[GET /admin/gateways/:id]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getAll` | `GET` | `/api/admin/gateways` |
| `getById` | `GET` | `/api/admin/gateways/:id` |
| `create` | `POST` | `/api/admin/gateways` |
| `update` | `PUT` | `/api/admin/gateways/:id` |
| `remove` | `DELETE` | `/api/admin/gateways/:id` |

## Aktifleştirme

1. `AppRoutes.tsx` — route import ve `<Route>` yorumlarını kaldır
2. `NavMain.tsx` — Gateway menü öğesini aç

## Ana Bileşenler

- **GatewayStatusBadge** — online/offline
- **SignalQualityIndicator** — sinyal göstergesi
