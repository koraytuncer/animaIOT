# Animals Feature

## Amaç

Çiftlikteki **hayvan** kayıtları: liste, oluşturma, detay sayfası (telemetri, cihaz kartı, geçmiş grafik).

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Farms](../farms/README.md) | `useActiveFarmScope` → `farmId` |
| [Devices](../devices/README.md) | Detayda atanmış cihaz |
| [Assignments](../devices/README.md#assignments-service) | Cihaz–hayvan eşleştirme |
| [API Animals](../../../../api/src/modules/animals/README.md) | `/animals/*` |

## Route'lar

| Path | Container |
|------|-----------|
| `/animals` | `AnimalsContainer` |
| `/animals/:id` | `AnimalDetailContainer` |

## Klasör Yapısı

```
animals/
├── containers/AnimalsContainer.tsx, AnimalDetailContainer.tsx
├── components/
│   ├── AnimalColumns.tsx, AnimalFormDialog.tsx
│   ├── AnimalInfoCard.tsx, AnimalTaxonomyFields.tsx
│   ├── EarTagInput.tsx, DeviceCard.tsx
│   ├── TelemetryCard.tsx, TelemetryGrid.tsx
│   └── TelemetryHistoryChart.tsx
├── hooks/useAnimals.ts, useAnimalTaxonomy.ts
├── services/animalsService.ts, animalTaxonomyService.ts
├── schemas/animalSchema.ts
└── types/animalTypes.ts, animalDetailTypes.ts, animalTaxonomyTypes.ts
```

## Akış

```mermaid
flowchart TD
  L[AnimalsContainer] --> E[EarTagInput check-ear-tag]
  L --> C[AnimalFormDialog create]
  L --> D[AnimalDetailContainer]
  D --> H[GET /animals/:id/history]
  D --> T[TelemetryGrid / Chart]
```

## API Eşlemesi

| Servis | Metod | HTTP | Endpoint |
|--------|-------|------|----------|
| animalsService | `getAll` | `GET` | `/api/animals?farmId=` |
| animalsService | `getDetail` | `GET` | `/api/animals/:id/detail` |
| animalsService | `getHistory` | `GET` | `/api/animals/:id/history?from=&to=` |
| animalsService | `checkEarTag` | `GET` | `/api/animals/check-ear-tag` |
| animalsService | `create` | `POST` | `/api/animals` |
| animalsService | `update` | `PUT` | `/api/animals/:id` |
| animalsService | `remove` | `DELETE` | `/api/animals/:id` |
| animalTaxonomyService | `getTaxonomy` | `GET` | `/api/animals/taxonomy` |

## Ana Bileşenler

- **AnimalFormDialog** — create/update; `form.reset` dialog açılırken (`useEffect` + `open`)
- **AnimalTaxonomyFields** — tür/ırk cascade seçimi
- **EarTagInput** — debounced müsaitlik kontrolü
- **AnimalDetailContainer** — detay + telemetri + geçmiş
- **TelemetryHistoryChart** — tarih aralığı grafiği

## İş Kuralları

- Liste aktif çiftlik `farmId` ile filtrelenir.
- `earTag` benzersizlik API'de enforce.
- i18n: `animals` namespace
