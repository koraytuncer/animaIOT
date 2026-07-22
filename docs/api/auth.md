# Auth Modülü — `/auth`

> Kod: `apps/api/src/modules/auth/` · Şema: `users`, `refreshtokens` ([database-schema.md](../database-schema.md))

Bireysel çiftçi kaydı ve tüm JWT tabanlı hesapların (bireysel + admin) giriş / token yaşam döngüsü.
Partner girişi ayrı uçtadır: [partners](partners.md) → `POST /partners/login`.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| POST | `/auth/register` | Public | Bireysel kullanıcı kaydı → `{ access_token, refresh_token, user }` |
| POST | `/auth/login` | Public | E-posta + şifre girişi → `{ access_token, refresh_token, user }` |
| POST | `/auth/refresh` | Public | Refresh token ile yeni token çifti (rotation) |
| POST | `/auth/logout` | JWT | Refresh token'ı revoke eder |
| GET | `/auth/me` | JWT | Oturum sahibinin profili |
| PATCH | `/auth/me` | JWT | Profil güncelleme |

## İş kuralları

- **Tek `token` alanı yoktur** — yanıt her zaman `access_token` + `refresh_token` çiftidir.
- **Rotation + reuse detection** (`RefreshTokenService`): her refresh'te eski token geçersizleşir;
  kullanılmış (rotate edilmiş) bir token tekrar gelirse ailenin tamamı revoke edilir.
  Rotation işlemi **transaction** içinde çalışır.
- `refreshtokens` koleksiyonu TTL index ile otomatik temizlenir.
- `users` tek koleksiyonda üç hesap tipini tutar: `individual | company | admin`
  (admin rolleri: `superadmin | admin | support | observer`).
- İstemci tarafı: 401'de sessiz refresh → başarısızsa logout (`createHttpClient` / admin `http.ts`).
