# AnimaIOT - Claude Code Kurallar

## Proje Yapisi
- Monorepo: `apps/api` (NestJS), `apps/web` (ciftci/partner UI), `apps/admin` (yonetim paneli)
- Paylasimli paketler: `@repo/types` (API sozlesmesi), `@repo/http` (HTTP + oturum + auth API), `@repo/ui` (bilesenler + uygulama iskeleti), `@repo/config` (tsconfig + ESLint) — detay: `docs/packages.md`
- **Ortak olan her sey pakette yasar:** web/admin/mobilin birlikte kullandigi kod (HTTP istemcisi, auth store, sozlesme tipleri, API yol/baslik sabitleri, layout iskeleti) uygulama icinde kopyalanmaz; once pakete eklenir
- Frontend: React 19 + Vite + TypeScript
- State: Zustand, React Query (TanStack Query)
- Routing: React Router DOM v7
- Forms: React Hook Form + Zod v4

### API modul yapisi (NestJS)
- Konum: `apps/api/src/modules/<domain>/`
- **Klasor derinligi karmasikliga gore olceklenir** — her modul firmware ile ayni agaca sahip olmak zorunda degil
- Alt klasor kurallari: `controllers/` (2+ controller), `services/` (2+ service), `dto/`, `schemas/`, `use-cases/` (sadece orkestrasyon)
- Basit CRUD modulleri duz yapida kalabilir (`cities`, `farms`, `assignments`)
- Admin route'lari ilgili domain modulunde `controllers/admin-*.controller.ts`
- Detay: [apps/api/src/modules/README.md](apps/api/src/modules/README.md)

## Dokumantasyon
- Kanonik proje dokumantasyonu `docs/` altindadir — insan dokumantasyonu buraya yazilir, `.claude/` altina yazilmaz
- `docs/architecture.md` — sistemin uctan uca isleyisi; `docs/database-schema.md` — MongoDB semalari
- `docs/api/<modul>.md` — modul basina endpoint referansi; `docs/panels/*.md` — web/admin/mobile/simulator panelleri
- **Yeni endpoint/modul/sayfa eklendiginde ilgili docs dosyasi ayni PR icinde guncellenir**
- `.claude/docs/` yalnizca Claude plan/oturum ciktilaridir — kalici bilgi oraya degil `docs/`a tasinir

## Tasarim Sistemi

### Temel Yaklasim
- **shadcn/ui** (New York style, neutral base) kullanilir
- **Tailwind CSS v4** ile CSS custom properties uzerinden tema yonetimi
- **Radix UI** primitifleri uzerine kurulu eriselebilir bilesenler
- **OKLCH** renk uzayi kullanilir (tum renk degerleri oklch formatinda)
- **Grayscale + accent** felsefesi: minimal renk, notr tonlar agirlikli
- Dark/Light mod destegi `.dark` class ile saglanir

### Renk Paleti
Renkler `packages/ui/src/styles/index.css` icinde CSS custom property olarak tanimli; web ve admin `src/index.css` icinden ayni dosyayi import eder (uygulamaya ozel token'lar kendi `src/index.css` dosyasinda kalir).
- Tum renkler **oklch** formatinda
- Primary/secondary/accent/muted hepsi **notr gri tonlari** (chroma = 0)
- Renkli accent token'lar: `--destructive` (turuncu-kirmizi, hue ~27), `--success` (yesil, hue ~145), `--info` (mavi, hue ~250), `--warning` (amber, hue ~75) — durum gostergeleri (badge, ikon, istatistik karti) icin bunlar kullanilir, hardcoded `text-green-500` vb. yasak
- Dark modda sidebar-primary **mavi** accent kullanir: `oklch(0.488 0.243 264.376)`

### Font
- **Geist Variable** (`@fontsource-variable/geist`)
- Tek font ailesi, heading ve body ayni font
- `--font-sans: 'Geist Variable', sans-serif`

### Border Radius
- Base: `--radius: 0.625rem` (10px)
- sm den 4xl e kadar kademeli olcekleme

### Bilesenler
- shadcn/ui bilesenleri `packages/ui/src/components/` altinda; `@repo/ui` uzerinden import edilir (uygulamalarda yerel `components/ui` yok)
- Paylasilan ortak bilesenler `packages/ui/src/components/common/` altinda (DataTable, PageHeader, ConfirmDialog, ErrorBoundary vb.); uygulamaya ozel ortak bilesenler `src/components/common/` altinda
- Sidebar bilesenleri `src/components/sidebar/` altinda
- Layout'lar `src/core/layouts/` altinda (MainLayout, AuthLayout)

### Icon
- **Lucide React** kullanilir, baska icon kutuphanesi kullanilmaz

### Utility
- `cn()` fonksiyonu (`clsx` + `tailwind-merge`) ile class birlestirme: `packages/ui/src/lib/utils.ts` (`import { cn } from '@repo/ui'`)
- Bilesenler `class-variance-authority` (CVA) ile variant yonetimi yapar

### Responsive
- Mobile breakpoint: 768px (`useIsMobile` hook)
- Sidebar mobilde collapse olur

## Kodlama Kurallari

### Styling
- Asla inline style kullanma, her zaman Tailwind utility class kullan
- Renk icin asla hardcoded deger kullanma, her zaman semantic token kullan (bg-primary, text-muted-foreground vb.)
- Yeni renk ekleme - `packages/ui/src/styles/index.css` deki CSS variable sistemine ekle
- Asla hex/rgb kullanma, oklch formatini kullan

### Bilesenler
- Yeni UI bileseni gerektiginde once shadcn/ui den ekle: `npx shadcn@latest add <component>`
- Mevcut shadcn bileseni varsa onu kullan, sifirdan yazma
- Ortak/paylasilir bilesenler `src/components/common/` altina
- Sayfa bazli bilesenler ilgili feature klasoru altina

### Form
- Form validasyonu icin Zod v4 kullan
- Form state icin React Hook Form kullan
- `@hookform/resolvers` ile entegre et
- **Dialog/sheet formlari:** `form.reset()` dialog **acilirken** (`useEffect` + `open`); kapanista degil. Ornek: `AnimalFormDialog`, `DeviceFormDialog`

### Auth (JWT + refresh token)
- Backend: `RefreshTokenService` (rotation, reuse detection, revoke) + `AuthCookieService` (tarayici cookie modu)
- **Web/admin (cookie modu):** istekler `x-auth-session: user | partner | admin` basligi tasir; refresh token httpOnly cookie'de (`heyeio_rt_<oturum>`), access token yalnizca bellekte, localStorage'da sadece profil. Token'i localStorage/sessionStorage'a YAZMA
- **Mobil (govde modu):** baslik gonderilmez; `{ access_token, refresh_token, user }` govdede gelir, SecureStore'da saklanir
- Istemci kurulumu: `@repo/http` — web/admin `createWebSession` (`src/core/api/session.ts`), mobil `createHttpClient` + `createAuthStore` (`src/api/http.ts`, `src/store/authStore.ts`). Auth store alanlari her yerde ayni: `accessToken`, `refreshToken`, `profile`
- Yol/baslik/parola sabitleri `@repo/types`'tan gelir (`AUTH_ROUTES`, `AUTH_SESSION_HEADER`, `PASSWORD_MIN_LENGTH`) — string olarak tekrar yazma
- 401'de sessiz refresh; yalnizca sunucu refresh token'i reddederse logout (ag hatasi/429/5xx oturumu kapatmaz)
- MongoDB transaction gerektiren islemler: refresh rotation, assignment, rollout, cihaz silme, admin user silme
- Replica set zorunlu: bkz. `apps/api/README.md`

### Data Fetching
- TanStack React Query kullan
- HTTP client: Axios
- API proxy: `/api` prefix i kullanilir

### Dil ve Kodlama Stili
- Kod ve degisken isimleri **Ingilizce**
- Yorum satirlari **Turkce**
- Kullaniciya gorunen tum metinler **i18n uzerinden** gelir, asla hardcoded string yazilmaz

## i18n (Coklu Dil) - KRITIK KURAL

**Her yeni ozellik, modul veya degisiklikte ceviri dosyalari MUTLAKA guncellenir.**
Kod tamamlanmadan once asagidaki kontrol listesi uygulanir:

### Frontend (react-i18next)
- Konum: `apps/web/src/core/i18n/locales/<dil>/<namespace>.json` (admin paneli sabit `tr`)
- Desteklenen diller: tr, en, az, es, ru
- Namespace'ler: common, auth, farms, animals, devices, dashboard
- Kullaniciya gorunen HER metin `t('key')` ile gelir (useTranslation hook)
- Hook disindaki dosyalarda (schema, util) `i18n.t('namespace:key')` kullanilir
- Tarih formatlari `getDateLocale()` ile dinamik locale alir (`@/core/i18n/dateLocale`)
- Yeni dil eklemek: `locales/<kod>/` klasoru olustur + `config.ts`'e ekle + bayrak `public/flags/` altina koy

### Backend (nestjs-i18n)
- Konum: `apps/api/src/i18n/<dil>/<namespace>.json`
- Desteklenen diller: tr, en, az, es, ru, de
- Namespace'ler: common, auth, farms, animals, devices, assignments, validation
- Kullaniciya donen tum mesajlar `MESSAGES` uzerinden i18n key olarak gider
- Gercek ceviri `AllExceptionsFilter` ve `TransformInterceptor` tarafindan yapilir
- Frontend her istekte `x-lang` header'i gonderir, backend buna gore ceviri yapar
- Yeni dil eklemek: `i18n/<kod>/` klasoru olustur, JSON'lari cevir — kod degisikligi gerekmez

### Kontrol Listesi (her PR/commit oncesi)
1. Yeni kullaniciya gorunen string var mi? → i18n key'i olustur
2. Tum 6 dil dosyasina eklendi mi? (en bos birakilamaz, en azindan Ingilizce olmali)
3. Backend'e yeni hata/basari mesaji eklendi mi? → `messages.ts`'e key ekle + 5 dil JSON'a yaz
4. `npx tsc --noEmit` her iki tarafta da gecti mi?
5. Hardcoded Turkce string kalmadi mi? (grep ile kontrol et)
