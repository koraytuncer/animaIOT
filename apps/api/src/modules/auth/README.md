# Auth Modülü

## Amaç

Bireysel (`individual`) ve admin (`admin`) kullanıcıların kayıt, giriş ve profil yönetimini sağlar. JWT token üretir.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Firms](../firms/README.md) | Firma kullanıcıları `firms/login` kullanır; bu modül değil |
| [Admin](../admin/README.md) | Admin kullanıcılar buradan `login` yapar (`accountType: admin`) |
| `User` şeması | `apps/api/src/modules/auth/user.schema.ts` |

## Veri Modeli

**User** — `firstName`, `lastName`, `email`, `passwordHash`, `accountType`, `role?` (admin), `firmaId?` (company)

## Akış

```mermaid
sequenceDiagram
  participant C as Client
  participant A as AuthController
  participant S as AuthService
  participant DB as MongoDB

  C->>A: POST /auth/register
  A->>S: register(dto)
  S->>DB: User create
  S-->>C: { token, user }

  C->>A: POST /auth/login
  A->>S: login(dto)
  S->>DB: email + bcrypt verify
  S-->>C: { token, user }

  C->>A: GET /auth/me (JWT)
  A->>S: getProfile(userId)
  S-->>C: user (passwordHash yok)
```

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| `POST` | `/api/auth/register` | Hayır | Bireysel kayıt |
| `POST` | `/api/auth/login` | Hayır | Giriş (individual + admin) |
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

**Response `data`:** `{ token, user }`

### POST `/api/auth/login`

**Body:** `{ "email", "password" }`

**Response `data`:** `{ token, user }` — Admin paneli `accountType === 'admin'` kontrolü yapar.

### GET / PATCH `/api/auth/me`

JWT zorunlu. PATCH alanları: `firstName`, `lastName`, `phone` (opsiyonel).

## İş Kuralları

- E-posta benzersiz olmalı.
- Şifre bcrypt ile hash'lenir.
- Admin kullanıcılar `accountType: admin` ile oluşturulur ([Admin modülü](../admin/README.md) veya seed).
