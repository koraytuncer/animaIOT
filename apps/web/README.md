# AnimaIOT Web

Bireysel çiftçi ve **firma (kurumsal)** kullanıcıları için React 19 + Vite frontend. İki ayrı namespace: bireysel (`/`) ve firma (`/firma/*`).

## Genel Kurallar

| Konu | Açıklama |
|------|----------|
| Routing | React Router DOM v7 — `src/routes/AppRoutes.tsx` |
| State | Zustand (`farmStore`, `firmaAuthStore`), TanStack React Query |
| Form | React Hook Form + Zod v4 |
| UI | `@repo/ui` (shadcn tabanlı) |
| HTTP | `http` (bireysel JWT), `firmaHttp` (firma JWT) — ortak `createHttpClient` factory |
| Auth | JWT access + refresh token; 401'de sessiz refresh |
| i18n | `react-i18next` — tüm kullanıcı metinleri `t('key')` |

## İki Kullanıcı Alanı

```
Bireysel (individual)          Firma (company)
─────────────────────          ─────────────────
/auth/login, /register         /firma/login, /register
/onboarding (ilk çiftlik)      /firma/onboarding
/  dashboard                   /firma/devices
/farms, /animals, /devices     /firma/tickets, /settings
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

### Firma

| Feature | README | Route |
|---------|--------|-------|
| Firma Auth | [features/firma-auth/README.md](src/features/firma-auth/README.md) | `/firma/login`, `/register`, `/onboarding` |
| Firma Devices | [features/firma-devices/README.md](src/features/firma-devices/README.md) | `/firma/devices`, `/firma/devices/:id` |
| Firma Tickets | [features/firma-tickets/README.md](src/features/firma-tickets/README.md) | `/firma/tickets` |
| Firma Settings | [features/firma-settings/README.md](src/features/firma-settings/README.md) | `/firma/settings` |

## Koruma Katmanları

| Bileşen | Rol |
|---------|-----|
| `ProtectedRoute` | Bireysel JWT |
| `RequireFarm` | Çiftlik yoksa `/onboarding` |
| `ProtectedFirmaRoute` | Firma JWT |
| `RequireFirmaProfile` | Profil eksikse `/firma/onboarding` |

## HTTP ve oturum

- `apps/web/src/core/api/createHttpClient.ts` — zarf açma, toast, 401 refresh, login yönlendirme
- `http` → `useAuthStore` (bireysel), `firmaHttp` → `useFirmaAuthStore` (firma)
- Store: `access_token` + `refresh_token` persist (`heyeio-auth`, `heyeio-firma-auth`)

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
