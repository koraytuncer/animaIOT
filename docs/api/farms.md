# Farms Modülü — `/farms`

> Kod: `apps/api/src/modules/farms/` · Şema: `farms` ([database-schema.md](../database-schema.md))

Bireysel kullanıcının çiftlik CRUD'u. Her kayıt oturum sahibi kullanıcıya aittir (`ownerId`);
başkasının çiftliğine erişim engellenir.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/farms` | JWT (bireysel) | Kullanıcının çiftlikleri |
| GET | `/farms/:id` | JWT (bireysel) | Çiftlik detayı |
| POST | `/farms` | JWT (bireysel) | Çiftlik oluşturur |
| PUT | `/farms/:id` | JWT (bireysel) | Çiftlik günceller |
| DELETE | `/farms/:id` | JWT (bireysel) | Çiftlik siler (soft delete) |

## İş kuralları

- Konum bilgisi [cities](cities.md) taksonomisinden seçilir.
- Çiftlik silinirken bağlı hayvan/cihaz ilişkileri servis katmanında ele alınır; hayvanlar bkz. [animals](animals.md).
