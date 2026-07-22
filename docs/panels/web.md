# Web Paneli — `apps/web`

Çiftçi tarafı web uygulaması. **İki ayrı alan** barındırır:
1. **Bireysel çiftçi** (`/`) — çiftlik, hayvan, cihaz yönetimi.
2. **Partner (kurumsal)** (`/partner/*`) — cihaz filosu izleme, ticket, alarm kuralları.

## Teknoloji

- React 19 + Vite + TypeScript
- React Router DOM v7 (`src/routes/AppRoutes.tsx`, `paths.ts`)
- TanStack React Query (veri) + Zustand (istemci durumu)
- React Hook Form + Zod v4 (formlar)
- shadcn/ui (New York) + Tailwind CSS v4 — tasarım kuralları: [CLAUDE.md](../../CLAUDE.md)
- i18n: `react-i18next`, 5 dil (`tr, en, az, es, ru`) — `src/core/i18n/locales/<dil>/<ns>.json`
- HTTP: `createHttpClient` — `/api` proxy, `x-lang` header, 401'de sessiz refresh

## Rotalar

### Bireysel alan (`ROUTES`)

| Rota | Sayfa | Tükettiği API |
|------|-------|----------------|
| `/login`, `/register`, `/onboarding` | Kimlik akışı | [auth](../api/auth.md) |
| `/` | Dashboard — özet istatistikler | [dashboard](../api/dashboard.md) |
| `/farms` | Çiftlik listesi/CRUD | [farms](../api/farms.md), [cities](../api/cities.md) |
| `/animals`, `/animals/:id` | Hayvan listesi + detay (canlı telemetri SSE, geçmiş grafik, atama) | [animals](../api/animals.md), [assignments](../api/assignments.md) |
| `/devices` | Cihaz listesi + claim akışı | [devices](../api/devices.md) |
| `/settings` | Kullanıcı ayarları | [auth](../api/auth.md) `PATCH /auth/me` |

### Partner alanı (`PARTNER_ROUTES`, ayrı namespace)

| Rota | Sayfa | Tükettiği API |
|------|-------|----------------|
| `/partner/login`, `/partner/onboarding` | Partner girişi | [partners](../api/partners.md) `POST /partners/login` |
| `/partner/devices`, `/partner/devices/:id` | Filo listesi + cihaz detayı (canlı telemetri SSE) | `GET /partners/devices*` |
| `/partner/tickets`, `/partner/tickets/:id` | Destek talepleri | [tickets](../api/tickets.md) |
| `/partner/alarm-rules` | Alarm eşik override'ları | [alarm-rules](../api/alarm-rules.md) |
| `/partner/settings` | Partner ayarları (webhook secret vb.) | `PUT /partners/me/settings` |

## Dizin yapısı

```
src/
  features/<domain>/     components / containers / hooks / services / schemas / types
    animals, auth, cities, dashboard, devices, farms,
    partner-auth, partner-devices, partner-tickets, partner-alarm-rules, partner-settings
  components/ui/         shadcn/ui bileşenleri
  components/common/     DataTable, PageHeader, ConfirmDialog ...
  components/sidebar/    Sidebar bileşenleri
  core/layouts/          MainLayout, AuthLayout
  core/i18n/             locale JSON'ları + config + dateLocale
  routes/                AppRoutes.tsx, paths.ts
  store/                 Zustand store'lar
```

## Önemli desenler

- Bireysel ve partner oturumları ayrı akışlardır; partner sayfaları partner JWT'si ister.
- Dialog/sheet formlarında `form.reset()` dialog **açılırken** çağrılır (`useEffect` + `open`).
- Canlı veri SSE ile gelir (EventSource) — hayvan detayı ve partner cihaz detayı.
- Tarih formatları `getDateLocale()` ile aktif dile göre.
