# Dashboard Feature

## Amaç

Bireysel kullanıcı **ana sayfa**: çiftlik özeti kartları, sağlık dağılımı grafiği. Aktif çiftlik scope'una göre filtrelenir.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Farms](../farms/README.md) | `useActiveFarmScope`, `farmStore` |
| [Animals](../animals/README.md) | Özet hayvan sayıları |
| [Devices](../devices/README.md) | Özet cihaz sayıları |
| [API Dashboard](../../../../api/src/modules/dashboard/README.md) | `GET /dashboard/summary` |

## Route

| Path | Container |
|------|-----------|
| `/` | `DashboardContainer` |

## Klasör Yapısı

```
dashboard/
├── containers/DashboardContainer.tsx
├── components/SectionCards.tsx, HealthChart.tsx
├── hooks/useDashboard.ts
├── services/dashboardService.ts
└── types/dashboardTypes.ts
```

## Akış

```mermaid
flowchart LR
  FS[farmStore farmId] --> DS[dashboardService.getSummary]
  DS --> SC[SectionCards]
  DS --> HC[HealthChart]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getSummary` | `GET` | `/api/dashboard/summary?farmId=` |

**Response (`DashboardSummary`):** hayvan/cihaz toplamları, sağlık dağılımı, uyarılar vb.

## Ana Bileşenler

- **SectionCards** — metrik kartları (toplam hayvan, cihaz, atama…)
- **HealthChart** — `healthDistribution` görselleştirme
- **useDashboardSummary** — React Query, `farmId` query key

## İş Kuralları

- `hydrated` olmadan skeleton gösterilir.
- Aktif çiftlik yoksa kartlar "tüm çiftlikler" veya boş durum mesajı.
- i18n: `dashboard` + `common` namespace
