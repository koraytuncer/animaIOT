# Auth Feature (Bireysel)

## Amaç

**Bireysel kullanıcı** kayıt ve giriş. JWT alındıktan sonra çiftlik onboarding veya dashboard'a yönlendirilir.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Farms](../farms/README.md) | İlk giriş sonrası `/onboarding` |
| [Firma Auth](../firma-auth/README.md) | Ayrı namespace (`/firma/login`) |
| [API Auth](../../../../api/src/modules/auth/README.md) | `POST /auth/*` |

## Route'lar

| Path | Container |
|------|-----------|
| `/login` | `LoginContainer` |
| `/register` | `RegisterContainer` |

## Klasör Yapısı

```
auth/
├── containers/LoginContainer.tsx, RegisterContainer.tsx
├── components/LoginForm.tsx, RegisterForm.tsx
├── hooks/useAuth.ts, useAuthMutations.ts
├── services/authService.ts
├── schemas/authSchema.ts
└── types/authTypes.ts
```

## Akış

```mermaid
sequenceDiagram
  participant U as Kullanıcı
  participant A as authService
  participant API as POST /auth/login
  participant F as RequireFarm

  U->>A: login / register
  A->>API: credentials
  API-->>U: token + user
  U->>F: /
  alt çiftlik yok
    F-->>U: /onboarding
  else çiftlik var
    F-->>U: dashboard
  end
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `login` | `POST` | `/api/auth/login` |
| `register` | `POST` | `/api/auth/register` |

## Ana Bileşenler

- **LoginForm** / **RegisterForm** — Zod schema, i18n `auth` namespace
- **useLogin** / **useRegister** — mutation + auth store güncelleme

## İş Kuralları

- `accountType: individual` beklenir (firma hesapları reddedilmeli — client kontrolü opsiyonel).
- Token `http` client interceptor ile gönderilir.
- Tüm metinler i18n: `apps/web/src/core/i18n/locales/*/auth.json`
