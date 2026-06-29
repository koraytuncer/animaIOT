# Cities Feature

## Amaç

**Paylaşımlı referans veri** bileşeni: ülke/şehir/ilçe seçimi. Kendi route'u yok; [Farms](../farms/README.md) formlarında kullanılır.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Farms](../farms/README.md) | `FarmFormDialog`, `OnboardingContainer` |
| [API Cities](../../../../api/src/modules/cities/README.md) | `GET /cities` |

## Route

Yok — yalnızca bileşen import'u.

## Klasör Yapısı

```
cities/
├── components/FarmLocationFields.tsx
├── hooks/useCities.ts
├── services/citiesService.ts
└── types/cityTaxonomyTypes.ts
```

## Akış

```mermaid
flowchart TD
  FF[FarmFormDialog] --> FL[FarmLocationFields]
  FL --> UC[useCities countryCode]
  UC --> API[GET /cities?country=TR]
  FL --> OUT[cityId + districtId]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getTaxonomy` | `GET` | `/api/cities?country=` |

**Response:** `CityTaxonomy` — ülkeler, şehirler, ilçeler hiyerarşik

## Ana Bileşenler

- **FarmLocationFields** — ülke seçimi → şehir → ilçe cascade
- **useCities** — React Query cache (ülke bazlı)

## İş Kuralları

- Varsayılan ülke genelde `TR`.
- i18n: `farms` namespace (konum etiketleri)
