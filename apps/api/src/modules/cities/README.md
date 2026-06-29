# Cities Modülü

## Amaç

**Referans veri**: ülke, il (şehir) ve ilçe listeleri. Çiftlik kayıt formunda konum seçimi için kullanılır.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Farms](../farms/README.md) | `cityId`, `districtId` alanları |
| Migrations | `seed-cities`, `seed-multi-country-cities` |

## Veri Modeli

**City** — `country`, `name`, `code`, `districts[]` (alt kayıtlar veya ayrı koleksiyon)

## Akış

```mermaid
flowchart TD
  U[Form açılır] --> C[GET /cities?country=TR]
  C --> T[CityTaxonomy: ülkeler + şehirler + ilçeler]
  T --> F[POST /farms cityId + districtId]
```

## Endpoint'ler

JWT zorunlu.

| Method | Path | Açıklama |
|--------|------|----------|
| `GET` | `/api/cities?country=` | Şehir taksonomisi (tek endpoint) |

### GET `/api/cities`

**Query:** `country` (opsiyonel) — ISO ülke kodu (`TR`, `DE`, …). Verilmezse desteklenen tüm ülkeler döner.

**Response `data`:** `CityTaxonomy` — ülke listesi, şehirler ve ilçeler hiyerarşik yapıda.

## İş Kuralları

- Salt okunur API; şehir verisi migration/seed ile yönetilir.
- `country` parametresi zorunlu veya varsayılan davranış controller'da tanımlıdır.
