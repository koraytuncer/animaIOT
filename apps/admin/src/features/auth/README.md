# Auth Feature

## Amaç

Admin paneline **giriş** ve oturum yönetimi. Yalnızca `accountType === admin` kullanıcılar kabul edilir.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Account](../account/README.md) | Giriş sonrası profil `/account` |
| [API Auth](../../../../api/src/modules/auth/README.md) | `POST /auth/login`, `/auth/refresh`, `/auth/logout` |
| `ProtectedRoute` | JWT yoksa `/login` yönlendirme |
| `useAuthStore` | Token + refreshToken Zustand store |

## Route

| Path | Container | Auth |
|------|-----------|------|
| `/login` | `LoginContainer` | Public (`AuthLayout`) |
| `/forgot-password` | `ForgotPasswordContainer` | Public (`AuthLayout`) |
| `/reset-password?token=…` | `ResetPasswordContainer` — maildeki bağlantının hedefi | Public (`AuthLayout`) |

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

store/authStore.ts     → persist: token + refreshToken + user
core/api/http.ts       → 401 refresh + toast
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
  API-->>AS: access_token + refresh_token + user
  alt accountType !== admin
    AS-->>U: AdminAccessDeniedError
  else OK
    AS->>Store: setSession
    Store-->>U: navigate /
  end

  Note over API,Store: 401 → http.ts sessiz refresh
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `login` | `POST` | `/api/auth/login` |
| `logout` | `POST` | `/api/auth/logout` |

**Not:** Kayıt endpoint'i admin panelinde kullanılmaz.

## Ana Bileşenler

- **LoginForm** — Zod `loginSchema`, submit → `useLogin` mutation
- **LoginContainer** — form + layout sarmalayıcı
- **useLogout** — `authService.logout(refreshToken)` + store temizleme
- **AdminAccessDeniedError** — partner/bireysel hesapla giriş denemesinde toast

## İş Kuralları

- `access_token` + `refresh_token` store'da persist edilir.
- HTTP client her istekte `Authorization: Bearer` ekler; 401'de refresh dener.
- Admin olmayan hesaplar reddedilir (client-side ek kontrol).
- Çıkışta refresh token sunucuda revoke edilir.
