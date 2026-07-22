# Cities Modülü — `/cities`

> Kod: `apps/api/src/modules/cities/` · Şema: `cities` ([database-schema.md](../database-schema.md))

İl/ilçe referans verisi (seed data, çoklu ülke). Çiftlik oluşturma/güncelleme formlarında
konum seçimi için kullanılır.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/cities` | JWT | İl/ilçe taksonomisi (ülke bazlı sorgu destekler) |

## Notlar

- Veri seed ile yüklenir; CRUD ucu yoktur.
- Web/mobile'da `cities` feature'ı bu ucu React Query ile cache'ler.
