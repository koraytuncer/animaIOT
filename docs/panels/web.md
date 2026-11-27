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
- i18n: `react-i18next`, 6 dil (`tr, en, az, es, ru, de`) — `src/core/i18n/locales/<dil>/<ns>.json`
- HTTP ve oturum: paylaşımlı `@repo/http` (`createWebSession`) — `/api` proxy, `x-lang` header, 401'de sessiz
  refresh. Kurulum `src/core/api/session.ts`'te ([packages.md](../packages.md))

## Rotalar

### Bireysel alan (`ROUTES`)

| Rota | Sayfa | Tükettiği API |
|------|-------|----------------|
| `/login`, `/register`, `/onboarding` | Kimlik akışı | [auth](../api/auth.md) |
| `/forgot-password`, `/reset-password?token=…` | Şifremi unuttum: bağlantı isteme + yeni şifre (maildeki bağlantının hedefi) | [auth](../api/auth.md) `POST /auth/forgot-password`, `/auth/reset-password` |
| `/` | Dashboard — özet istatistikler | [dashboard](../api/dashboard.md) |
| `/farms` | Çiftlik listesi/CRUD | [farms](../api/farms.md), [cities](../api/cities.md) |
| `/animals`, `/animals/:id` | Hayvan listesi + detay (canlı telemetri SSE, geçmiş grafik, atama) | [animals](../api/animals.md), [assignments](../api/assignments.md) |
| `/devices` | Cihaz listesi + claim akışı | [devices](../api/devices.md) |
| `/settings` | Kullanıcı ayarları | [auth](../api/auth.md) `PATCH /auth/me` |

### Partner alanı (`PARTNER_ROUTES`, ayrı namespace)

| Rota | Sayfa | Tükettiği API |
|------|-------|----------------|
| `/partner/login`, `/partner/onboarding` | Partner girişi | [partners](../api/partners.md) `POST /partners/login` |
| `/partner/forgot-password`, `/partner/reset-password?token=…` | Partner şifremi unuttum (company hesaplarının maildeki bağlantısı buraya gelir) | [auth](../api/auth.md) `POST /auth/forgot-password`, `/auth/reset-password` |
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
  components/common/     Uygulamaya özel ortak bileşenler: route guard'ları (ProtectedRoute, RequireFarm ...),
                         NavUser (iskelet bileşenleri @repo/ui: AppShell, SidebarAppLayout, SessionGate)
                         (shadcn/ui + DataTable/PageHeader/ConfirmDialog `@repo/ui` paketindedir)
  components/sidebar/    Sidebar bileşenleri
  core/layouts/          MainLayout, AuthLayout
  core/api/              http.ts, partnerHttp.ts, queryClient.ts, session.ts (oturum + cache temizliği)
  core/i18n/             locale JSON'ları + config + dateLocale + setLanguage (tembel dil yükleme)
  hooks/                 useEventStream (ortak SSE), usePersistHydrated, useActiveFarmScope
  routes/                AppRoutes.tsx, paths.ts
  store/                 Zustand store'lar
```

## Önemli desenler

- Bireysel ve partner oturumları ayrı akışlardır; partner sayfaları partner JWT'si ister.
- Dialog/sheet formlarında `form.reset()` dialog **açılırken** çağrılır (`useEffect` + `open`).
- Canlı veri SSE ile gelir — hayvan detayı ve partner cihaz detayı aynı `useEventStream` hook'unu
  kullanır (`fetch-event-source`, `Authorization` header'ı). 401'de `http.refreshSession()` ile token
  yenilenip bağlantı tekrar denenir; ağ hatasında üstel geri çekilme (1 sn → 30 sn) uygulanır.
- Tarih formatları `getDateLocale()` ile aktif dile göre.
- **Oturum modeli (httpOnly cookie):** refresh token tarayıcıda JS'in göremediği httpOnly cookie'dedir
  (`animaiot_rt_user`, `animaiot_rt_partner`); access token **yalnızca bellektedir**. localStorage'da sadece profil
  durur (`animaiot-auth`, `animaiot-partner-auth`) — oturum, profilin varlığıyla tanımlanır. Sayfa yenilenince ilk
  API isteğinden önce cookie ile sessizce yeni access token alınır. Eski sürümün localStorage'daki token'ları
  ilk açılışta silinir (kullanıcı bir kez yeniden giriş yapar).
- **Oturum kapatma:** `userSession.logout()` / `partnerSession.logout()` sunucudaki cookie'yi iptal eder, sonra
  profil + aktif çiftlik + tüm React Query cache'ini temizler; aynı temizlik refresh token geçersiz çıktığında da çalışır.
- **Sekmeler arası:** bir sekmede çıkış yapılınca diğer sekmelerin bellekteki token'ı ve cache'i de temizlenir
  (`storage` olayı). Refresh isteği Web Locks ile sekmeler arasında sıraya sokulur (rotation + reuse detection
  varken eşzamanlı yenileme oturumu düşürmesin diye).
- **Geçici hatalar:** refresh sırasında ağ hatası / 429 / 5xx oturumu **kapatmaz**; yalnızca sunucu refresh
  token'ı reddederse (401/403) login'e dönülür.
- **Şifre değiştirme:** hesap ayarları ve partner ayarları sayfalarında `ChangePasswordCard` (`@repo/ui`) —
  `POST /auth/change-password`. Diğer cihazlardaki oturumlar kapanır, bu sekme yeni token'la devam eder.
- **Şifremi unuttum:** giriş formlarında parola etiketinin yanında bağlantı. Formlar `@repo/ui`'den
  (`ForgotPasswordForm`, `ResetPasswordForm`; metinler `common.json` → `forgotPassword.*`, `resetPassword.*`).
  Onay ekranı geneldir (hesabın varlığı açık edilmez). Yeni şifre kaydedilince tüm oturumlar kapanır ve login'e
  dönülür. Sıfırlama rotaları `RESET_PASSWORD_PATHS`'ten (`@repo/types`) gelir — backend maildeki bağlantıyı aynı
  sabitle kurar.
- **Hata toast'ları:** merkezi interceptor yalnızca mutasyon (POST/PUT/PATCH/DELETE) hatalarında toast
  gösterir; sorgu hataları sayfanın kendi hata durumunda gösterilir. İstisna için istek ayarında
  `toastError: true` / `silentError: true` kullanılır.
- **Kod bölme:** sayfalar `React.lazy` ile route bazında yüklenir (`routes/AppRoutes.tsx`); layout'lar
  `<Outlet />` çevresinde `RouteErrorBoundary` + `Suspense` içerir (`SidebarAppLayout`, `@repo/ui`). Yedek dil (tr) ana pakettedir, diğer
  diller seçildiğinde indirilir — dil değiştirmek için `i18n.changeLanguage` yerine `setLanguage` kullanılır.
- **Çiftlik koruması:** `RequireFarm` çiftlik listesi alınamazsa onboarding'e yönlendirmez; hata ekranı ve
  "Tekrar dene" gösterir.
- **`@repo/ui` çeviri sözleşmesi:** paylaşılan bileşenlerin beklediği anahtarlar `UiTranslations` tipindedir;
  `tr/common.json` bu tipe karşı derleme zamanında doğrulanır.
