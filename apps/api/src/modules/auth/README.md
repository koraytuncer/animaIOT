# Auth Modülü

## Amaç

Bireysel (`individual`) ve admin (`admin`) kullanıcıların kayıt, giriş ve profil yönetimini sağlar. **JWT access token** + **opaque refresh token** çifti üretir.

> `accountType: company` kullanıcılar bu uç noktayı **kullanamaz** — `login()` onları reddedip `/partners/login`'e yönlendiren bir hata döner (bkz. İş Kuralları).

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Partners](../partners/README.md) | Partner kullanıcıları `partners/login` kullanır; aynı `RefreshTokenService` paylaşılır |
| [Users](../users/README.md) | Admin kullanıcı silme → `revokeAllForUser` |
| `RefreshTokenService` | `refresh-token.service.ts` — issuance, rotation, revocation |
| `User` şeması | `apps/api/src/modules/auth/user.schema.ts` |
| `RefreshToken` şeması | `schemas/refresh-token.schema.ts` |
| `PasswordResetService` | `password-reset.service.ts` — "şifremi unuttum" token'ı + mail |
| `PasswordResetToken` şeması | `schemas/password-reset-token.schema.ts` |
| [Mail](../mail/mail.service.ts) | `MailService` — SMTP ayarları admin panelinden (`smtpsettings`) |

## Veri Modeli

**User** — `firstName`, `lastName`, `email`, `passwordHash`, `accountType`, `country`, `language`, `role?` (admin), `partnerId?` (company)

**RefreshToken** — `userId`, `tokenHash` (SHA-256), `expiresAt`, `revokedAt?`

**PasswordResetToken** — `userId`, `tokenHash` (SHA-256), `expiresAt` (TTL), `usedAt?`

## Akış

```mermaid
sequenceDiagram
  participant C as Client
  participant A as AuthController
  participant S as AuthService
  participant R as RefreshTokenService
  participant DB as MongoDB

  C->>A: POST /auth/login
  A->>S: login(dto)
  S->>R: issueTokenPair(user)
  R->>DB: RefreshToken create
  S-->>C: { access_token, refresh_token, user }

  C->>A: POST /auth/refresh
  A->>R: rotate(refresh_token)
  Note over R: Transaction: eski revoke + yeni create
  R-->>C: { access_token, refresh_token }

  C->>A: POST /auth/logout (JWT)
  A->>R: revoke(refresh_token)
```

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| `POST` | `/api/auth/register` | Hayır | Bireysel kayıt (throttle: 5/dk) |
| `POST` | `/api/auth/login` | Hayır | Giriş (individual + admin) |
| `POST` | `/api/auth/refresh` | Hayır | Token rotation |
| `POST` | `/api/auth/logout` | Hayır (refresh token) | Refresh token iptal; cookie modunda cookie silinir |
| `POST` | `/api/auth/change-password` | JWT | Parola değişimi; tüm oturumlar kapanır, yeni token çifti döner |
| `POST` | `/api/auth/forgot-password` | Hayır | Sıfırlama bağlantısı e-postalar; yanıt hesaptan bağımsız (throttle: 5/dk) |
| `POST` | `/api/auth/reset-password` | Hayır (sıfırlama token'ı) | Yeni parola; token tüketilir, tüm oturumlar kapanır (throttle: 5/dk) |
| `GET` | `/api/auth/me` | JWT | Profil oku |
| `PATCH` | `/api/auth/me` | JWT | Profil güncelle |

### POST `/api/auth/register`

**Body (`RegisterDto`):**

```json
{
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "password": "string (min 6)",
  "phone": "string?",
  "country": "TR?",
  "language": "tr?"
}
```

**Response `data`:** `{ access_token, refresh_token, user }`

### POST `/api/auth/login`

**Body:** `{ "email", "password" }`

**Response `data`:** `{ access_token, refresh_token, user }` — Admin paneli ayrıca frontend'de `accountType === 'admin'` kontrolü yapar. Backend `accountType === 'company'` kullanıcıları `401 usePartnerLogin` ile reddeder.

### POST `/api/auth/refresh`

**Body:** `{ "refresh_token": "string" }`

**Response `data`:** `{ access_token, refresh_token }` — Eski refresh token revoke edilir (rotation).

### POST `/api/auth/logout`

**Body:** `{ "refresh_token": "string" }` (gövde modu) ya da boş (cookie modu). JWT gerekmez — token'a sahip olmak onu iptal etmeye yeterlidir.

> **Cookie modu:** tarayıcı istemcileri `x-auth-session: user | partner | admin` başlığı gönderir; refresh token
> gövde yerine httpOnly cookie'de (`animaiot_rt_<oturum>`) taşınır (`AuthCookieService`). Ayrıntı ve ortam
> değişkenleri: [docs/api/auth.md](../../../../../docs/api/auth.md).

### GET / PATCH `/api/auth/me`

JWT zorunlu. PATCH alanları: `firstName`, `lastName`, `phone` (opsiyonel).

## Ortam Değişkenleri

| Değişken | Varsayılan | Açıklama |
|----------|------------|----------|
| `JWT_SECRET` | — | Access token imzası |
| `JWT_EXPIRES_IN` | `15m` | Access token ömrü |
| `JWT_REFRESH_EXPIRES_DAYS` | `30` | Refresh token ömrü (gün) |
| `WEB_APP_URL` | `http://localhost:5173` | Sıfırlama bağlantısı — bireysel + partner (web) |
| `ADMIN_APP_URL` | `http://localhost:5174` | Sıfırlama bağlantısı — admin paneli |
| `PASSWORD_RESET_TOKEN_TTL_MINUTES` | `60` | Sıfırlama bağlantısının ömrü (dakika) |

## İş Kuralları

- E-posta benzersiz olmalı.
- Şifre bcrypt ile hash'lenir.
- Refresh token ham değeri DB'de saklanmaz — yalnızca SHA-256 hash.
- **Reuse detection:** İptal edilmiş refresh token tekrar gelirse kullanıcının tüm refresh token'ları revoke edilir.
- Rotation `runInTransaction()` ile yapılır — replica set gerekir.
- Admin kullanıcılar `accountType: admin` ile oluşturulur (seed veya admin-users modülü).
- **Şifremi unuttum:** tüm hesap türleri için; yanıt hesap varlığını sızdırmaz, token tek kullanımlıktır ve
  yalnızca hash'i saklanır, sıfırlamada tüm refresh token'lar revoke edilir. Bağlantı hesap türüne göre web
  (`/reset-password`, `/partner/reset-password`) veya admin (`/reset-password`) paneline gider. Ayrıntı:
  [docs/api/auth.md](../../../../../docs/api/auth.md).
- Partner (company) hesapları `/auth/login` ile giriş yapamaz — `/partners/login` kullanmalı. Aksi halde bireysel uygulamada çiftliği olmayan kullanıcı gibi onboarding'e düşerlerdi.
