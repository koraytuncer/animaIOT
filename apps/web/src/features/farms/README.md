# Farms Feature

## Amaç

**Çiftlik** CRUD ve ilk kullanım **onboarding** akışı. Aktif çiftlik seçimi `farmStore` ile tüm modüllere yayılır.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Cities](../cities/README.md) | `FarmLocationFields` — il/ilçe seçimi |
| [Animals](../animals/README.md) | `farmId` filtresi |
| [Devices](../devices/README.md) | `farmId` filtresi |
| [Dashboard](../dashboard/README.md) | `useActiveFarmScope` |
| [API Farms](../../../../api/src/modules/farms/README.md) | `GET/POST/PUT/DELETE /farms` |

## Route'lar

| Path | Container | Auth |
|------|-----------|------|
| `/onboarding` | `OnboardingContainer` | JWT (çiftlik zorunlu değil) |
| `/farms` | `FarmsContainer` | JWT + `RequireFarm` |

## Klasör Yapısı

```
farms/
├── containers/FarmsContainer.tsx, OnboardingContainer.tsx
├── components/FarmColumns.tsx, FarmFormDialog.tsx
├── hooks/useFarms.ts
├── services/farmsService.ts
├── schemas/farmSchema.ts
└── types/farmTypes.ts
```

## Akış

```mermaid
flowchart TD
  R[Kayıt / Giriş] --> RF{Çiftlik var mı?}
  RF -->|Hayır| OB[OnboardingContainer]
  OB --> CF[POST /farms]
  CF --> FS[farmStore setActiveFarm]
  FS --> D[Dashboard /]
  RF -->|Evet| D
  FC[FarmsContainer] --> CRUD[farms CRUD]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getAll` | `GET` | `/api/farms` |
| `create` | `POST` | `/api/farms` |
| `update` | `PUT` | `/api/farms/:id` |
| `remove` | `DELETE` | `/api/farms/:id` |

**Form alanları (`FarmFormValues`):** `name`, `countryCode`, `cityId`, `districtId`, `address?`, koordinatlar

## Ana Bileşenler

- **OnboardingContainer** — ilk çiftlik oluşturma, animasyonlu geçiş mesajları
- **FarmsContainer** — liste, düzenleme dialog, silme
- **FarmFormDialog** — create/edit paylaşımlı form; `form.reset` dialog açılırken
- **useFarmStore** — aktif `farmId` persist

## İş Kuralları

- `RequireFarm` guard çiftlik yoksa `/onboarding`'e yönlendirir.
- Sidebar "Çiftlikler" (`nav.farms`).
- i18n: `farms` namespace
