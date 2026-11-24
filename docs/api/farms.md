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
- **Silme koruması**: çiftlikte silinmemiş hayvan veya cihaz varken `DELETE /farms/:id`
  `409 farms.error.hasChildren` döner; önce hayvanlar silinmeli, cihazlar çiftlikten çıkarılmalıdır.
  (Aksi halde hayvanlar görünmez olur, cihazlar silinmiş çiftliğe bağlı kalırdı.)
- Başka kullanıcıya ait çiftlik `403` yerine `404 farms.error.notFound` döner (id varlığı sızdırılmaz).
