# Auth Feature

## Amaç

Admin paneline **giriş** ve oturum yönetimi. Yalnızca `accountType === admin` kullanıcılar kabul edilir.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Account](../account/README.md) | Giriş sonrası profil `/account` |
| [API Auth](../../../../api/src/modules/auth/README.md) | `POST /auth/login` |
| `ProtectedRoute` | JWT yoksa `/login` yönlendirme |
| `useAuthStore` | Token + user Zustand store |

## Route

| Path | Container | Auth |
|------|-----------|------|
| `/login` | `LoginContainer` | Public (`AuthLayout`) |

## Klasör Yapısı

```
auth/
├── containers/LoginContainer.tsx
├── components/LoginForm.tsx
├── hooks/useAuth.ts, useAuthMutations.ts
├── services/authService.ts
├── schemas/authSchema.ts
├── types/authTypes.ts
└── errors.ts          # AdminAccessDeniedError
```

## Akış

```mermaid
sequenceDiagram
  participant U as Admin
  participant LF as LoginForm
  participant AS as authService
  participant API as POST /auth/login
  participant Store as useAuthStore

  U->>LF: email + password
  LF->>AS: login(input)
  AS->>API: credentials
  API-->>AS: token + user
  alt accountType !== admin
    AS-->>U: AdminAccessDeniedError
  else OK
    AS->>Store: setSession
    Store-->>U: navigate /
  end
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `login` | `POST` | `/api/auth/login` |

**Not:** Kayıt endpoint'i admin panelinde kullanılmaz.

## Ana Bileşenler

- **LoginForm** — Zod `loginSchema`, submit → `useLogin` mutation
- **LoginContainer** — form + layout sarmalayıcı
- **AdminAccessDeniedError** — firma/bireysel hesapla giriş denemesinde toast

## İş Kuralları

- Token `localStorage` (veya store persist) ile saklanır.
- HTTP client her istekte `Authorization: Bearer` ekler.
- Admin olmayan hesaplar reddedilir (client-side ek kontrol).
