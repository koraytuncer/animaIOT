# Dashboard Feature

## Amaç

Giriş sonrası **genel bakış** sayfası: ana modüllere hızlı erişim kartları. Henüz canlı istatistik/API çağrısı yok.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Partners](../partners/README.md) | Kart linki |
| [Devices](../devices/README.md) | Kart linki |
| [Tickets](../tickets/README.md) | Kart linki |

## Route

| Path | Container |
|------|-----------|
| `/` | `DashboardContainer` |

## Klasör Yapısı

```
dashboard/
└── containers/DashboardContainer.tsx
```

## Akış

```mermaid
flowchart LR
  D[Dashboard /] --> F[/partners]
  D --> DV[/devices]
  D --> T[/tickets]
```

## API Eşlemesi

Şu an **yok**. İleride `GET /api/dashboard/summary` veya admin özet endpoint'i eklenebilir.

## Ana Bileşenler

- **DashboardContainer** — `PageHeader` + 3 adet `Card` link (`ROUTES.partners`, `devices`, `tickets`)

## Geliştirme Notları

- Sidebar'da "Genel Bakış" (`NavMain`)
- İstatistik widget'ları için ayrı service/hook eklenebilir
