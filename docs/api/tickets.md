# Tickets Modülü — `/partners/tickets`, `/admin/tickets`

> Kod: `apps/api/src/modules/tickets/` · Şema: `tickets` ([database-schema.md](../database-schema.md))

Partner ↔ admin **destek talebi** akışı. Partner talep açar, admin yanıtlar/durum günceller.

## Endpoint'ler

### Partner tarafı

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| POST | `/partners/tickets` | JWT (partner) | Yeni destek talebi açar |
| GET | `/partners/tickets` | JWT (partner) | Partnerın talepleri |

### Admin tarafı

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/admin/tickets` | Admin | Tüm talepler |
| PUT | `/admin/tickets/:id` | Admin | Talep günceller (durum, yanıt) |

## Notlar

- Bireysel kullanıcıların ticket akışı yoktur — yalnızca partner ↔ admin.
- Web'de `/partner/tickets`, admin'de `/tickets` sayfaları bu uçları tüketir.
