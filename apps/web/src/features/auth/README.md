# Auth Feature (Bireysel)

## Amaç

**Bireysel kullanıcı** kayıt ve giriş. Token çifti alındıktan sonra çiftlik onboarding veya dashboard'a yönlendirilir.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Farms](../farms/README.md) | İlk giriş sonrası `/onboarding` |
| [Partner Auth](../partner-auth/README.md) | Ayrı namespace (`/partner/login`) |
| [API Auth](../../../../api/src/modules/auth/README.md) | `POST /auth/*` |

## Route'lar

| Path | Container |
|------|-----------|
| `/login` | `LoginContainer` |
| `/register` | `RegisterContainer` |
| `/forgot-password` | `ForgotPasswordContainer` (`ForgotPasswordForm`, `@repo/ui`) |
| `/reset-password?token=…` | `ResetPasswordContainer` (`ResetPasswordForm`, `@repo/ui`) — maildeki bağlantının hedefi |

## Klasör Yapısı

```
auth/
├── containers/LoginContainer.tsx, RegisterContainer.tsx
├── components/LoginForm.tsx, RegisterForm.tsx
├── hooks/useAuth.ts, useAuthMutations.ts
├── services/authService.ts
├── schemas/authSchema.ts
└── types/authTypes.ts

store/authStore.ts   → persist: token + refreshToken + user
core/api/http.ts     → createHttpClient (bireysel oturum)
```

## Akış

```mermaid
sequenceDiagram
  participant U as Kullanıcı
  participant A as authService
  participant API as POST /auth/login
  participant S as authStore
  participant F as RequireFarm

  U->>A: login / register
  A->>API: credentials
  API-->>S: access_token + refresh_token + user
  S->>F: /
  alt çiftlik yok
    F-->>U: /onboarding
  else çiftlik var
    F-->>U: dashboard
  end

  Note over API,S: 401 → http interceptor sessiz refresh
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `login` | `POST` | `/api/auth/login` |
| `register` | `POST` | `/api/auth/register` |

**Response:** `{ access_token, refresh_token, user }`

## Ana Bileşenler

- **LoginForm** / **RegisterForm** — Zod schema, i18n `auth` namespace
- **useLogin** / **useRegister** — mutation + `setSession` (her iki token)
- **authStore** — `setTokens` refresh interceptor tarafından da kullanılır

## İş Kuralları

- `accountType: individual` beklenir (partner hesapları reddedilmeli — client kontrolü opsiyonel).
- Access token `http` interceptor ile gönderilir; süresi dolunca refresh otomatik.
- Login sonrası `user.language` ile i18n senkronize edilir.
- Tüm metinler i18n: `apps/web/src/core/i18n/locales/*/auth.json`
