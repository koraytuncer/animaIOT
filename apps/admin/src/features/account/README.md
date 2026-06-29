# Account Feature

## Amaç

Oturum açmış **admin kullanıcının kendi profilini** görüntüleme ve güncelleme (`/account`). Sidebar kullanıcı menüsünden erişilir.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Auth](../auth/README.md) | JWT oturum, `AuthUser` tipi |
| [API Auth](../../../../api/src/modules/auth/README.md) | `GET/PATCH /auth/me` |

## Route

| Path | Container |
|------|-----------|
| `/account` | `AccountContainer` |

## Klasör Yapısı

```
account/
├── containers/AccountContainer.tsx
├── hooks/useAccount.ts
├── services/accountService.ts
└── schemas/accountSchema.ts
```

## Akış

```mermaid
sequenceDiagram
  participant A as AccountContainer
  participant S as accountService
  participant API as /auth/me

  A->>S: getProfile
  S->>API: GET
  A->>S: updateProfile
  S->>API: PATCH
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getProfile` | `GET` | `/api/auth/me` |
| `updateProfile` | `PATCH` | `/api/auth/me` |

**Güncellenebilir alanlar:** `firstName`, `lastName`, `phone`

## Ana Bileşenler

- **AccountContainer** — salt okunur email/rol kartı + düzenlenebilir form
- React Hook Form + `accountSchema`

## İş Kuralları

- E-posta değişikliği bu ekranda yok (güvenlik).
- Şifre değişikliği henüz ayrı flow olarak eklenmemiş olabilir.
