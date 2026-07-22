# Users Modülü — `/admin/users`

> Kod: `apps/api/src/modules/users/` · Şema: `users` ([database-schema.md](../database-schema.md))

Admin paneli kullanıcılarının (accountType=admin) yönetimi. Bireysel kullanıcı kaydı [auth](auth.md)'tadır.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/admin/users` | Admin | Admin kullanıcılarını listeler |
| GET | `/admin/users/:id` | Admin | Tek admin kullanıcı detayı |
| POST | `/admin/users` | Admin (superadmin) | Yeni admin kullanıcı oluşturur |
| PUT | `/admin/users/:id` | Admin (superadmin) | Admin kullanıcı günceller (rol dahil) |
| DELETE | `/admin/users/:id` | Admin (superadmin) | Admin kullanıcı siler (**transaction**, soft delete) |

## İş kuralları

- Rol hiyerarşisi: `superadmin > admin > support > observer` — oluşturma/güncelleme/silme
  yalnızca `superadmin`.
- Silme transaction içinde çalışır (bağlı refresh token'lar da revoke edilir).
- Mutasyonlar audit log'a yazılır.
