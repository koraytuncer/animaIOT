# Farms Modülü

## Amaç

Bireysel kullanıcıların **çiftlik (farm)** kayıtlarını oluşturması, güncellemesi ve silmesi. Hayvan ve cihazlar çiftliğe bağlanır.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Auth](../auth/README.md) | JWT — çiftlik `userId` ile sahiplenilir |
| [Animals](../animals/README.md) | `farmId` ile hayvan listesi |
| [Devices](../devices/README.md) | `farmId` ile cihaz listesi |
| [Cities](../cities/README.md) | Konum seçimi için il/ilçe referansı |
| [Dashboard](../dashboard/README.md) | `farmId` filtresi ile özet |

## Veri Modeli

**Farm** — `name`, `userId`, `country`, `cityId`, `districtId`, `address?`, koordinatlar

## Akış

```mermaid
flowchart TD
  U[Kullanıcı giriş] --> C[POST /farms]
  C --> F[Farm oluştur]
  F --> A[POST /animals farmId ile]
  F --> D[POST /devices farmId ile]
```

## Endpoint'ler

Tüm endpoint'ler **JWT zorunlu**.

| Method | Path | Açıklama |
|--------|------|----------|
| `GET` | `/api/farms` | Kullanıcının tüm çiftlikleri |
| `GET` | `/api/farms/:id` | Tek çiftlik |
| `POST` | `/api/farms` | Yeni çiftlik |
| `PUT` | `/api/farms/:id` | Güncelle |
| `DELETE` | `/api/farms/:id` | Sil |

### POST `/api/farms` — `CreateFarmDto`

Tipik alanlar: `name`, `country`, `cityId`, `districtId`, `address`, `latitude`, `longitude`

### Yetkilendirme

Servis katmanında `userId` eşleşmesi kontrol edilir; başka kullanıcının çiftliğine erişim reddedilir.

## İş Kuralları

- Çiftlik silindiğinde bağlı hayvan/cihaz davranışı servis kurallarına tabidir (ilişkili kayıtlar kontrol edilir).
