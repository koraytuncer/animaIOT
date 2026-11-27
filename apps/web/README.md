# AnimaIOT Web

Bireysel çiftçi ve **partner (kurumsal)** kullanıcıları için React 19 + Vite frontend. İki ayrı namespace: bireysel (`/`) ve partner (`/partner/*`).

## Genel Kurallar

| Konu | Açıklama |
|------|----------|
| Routing | React Router DOM v7 — `src/routes/AppRoutes.tsx` |
| State | Zustand (`farmStore`, `partnerAuthStore`), TanStack React Query |
| Form | React Hook Form + Zod v4 |
| UI | `@repo/ui` (shadcn tabanlı) |
| HTTP | `http` (bireysel JWT), `partnerHttp` (partner JWT) — ortak `@repo/http` (`createWebSession`), kurulum `src/core/api/session.ts` |
| Auth | JWT access + refresh token; 401'de sessiz refresh |
| i18n | `react-i18next` — tüm kullanıcı metinleri `t('key')` |

## İki Kullanıcı Alanı

```
Bireysel (individual)          Partner (company)
─────────────────────          ─────────────────
/auth/login, /register         /partner/login, /register
/onboarding (ilk çiftlik)      /partner/onboarding
/  dashboard                   /partner/devices
/farms, /animals, /devices     /partner/tickets, /settings
```

## Feature Haritası

### Bireysel

| Feature | README | Route |
|---------|--------|-------|
| Auth | [features/auth/README.md](src/features/auth/README.md) | `/login`, `/register` |
| Farms | [features/farms/README.md](src/features/farms/README.md) | `/onboarding`, `/farms` |
| Animals | [features/animals/README.md](src/features/animals/README.md) | `/animals`, `/animals/:id` |
| Devices | [features/devices/README.md](src/features/devices/README.md) | `/devices` |
| Dashboard | [features/dashboard/README.md](src/features/dashboard/README.md) | `/` |
| Cities | [features/cities/README.md](src/features/cities/README.md) | *(paylaşımlı bileşen)* |

### Partner

| Feature | README | Route |
|---------|--------|-------|
| Partner Auth | [features/partner-auth/README.md](src/features/partner-auth/README.md) | `/partner/login`, `/register`, `/onboarding` |
| Partner Devices | [features/partner-devices/README.md](src/features/partner-devices/README.md) | `/partner/devices`, `/partner/devices/:id` |
| Partner Tickets | [features/partner-tickets/README.md](src/features/partner-tickets/README.md) | `/partner/tickets` |
| Partner Settings | [features/partner-settings/README.md](src/features/partner-settings/README.md) | `/partner/settings` |

## Koruma Katmanları

| Bileşen | Rol |
|---------|-----|
| `ProtectedRoute` | Bireysel JWT |
| `RequireFarm` | Çiftlik yoksa `/onboarding` |
| `ProtectedPartnerRoute` | Partner JWT |
| `RequirePartnerProfile` | Profil eksikse `/partner/onboarding` |

## HTTP ve oturum

- `packages/http/src/client.ts` — zarf açma, bildirim, 401 refresh; `packages/http/src/web.ts` — tarayıcı oturumu (httpOnly cookie)
- `http` → `useAuthStore` (bireysel), `partnerHttp` → `usePartnerAuthStore` (partner)
- Store: `access_token` + `refresh_token` persist (`animaiot-auth`, `animaiot-partner-auth`)

## Form dialog konvansiyonu

Dialog formlarında `form.reset()` **açılırken** çalıştırılır:

```tsx
useEffect(() => {
  if (!open) return;
  form.reset(defaultValues);
}, [open, form, /* edit modunda animal vb. */]);
```

Kapanışta reset yapılmaz — dialog animasyonu sırasında alanların sıfırlanmasını önler. Uygulayan bileşenler: `AnimalFormDialog`, `DeviceFormDialog`, `FarmFormDialog`.

## API Dokümantasyonu

Backend: [apps/api/README.md](../api/README.md)
