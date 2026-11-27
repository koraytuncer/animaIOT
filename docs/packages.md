# Paylaşımlı Paketler

> Kural: web, admin ve mobilin ortak kullandığı her şey `packages/*` altında **tek kaynaktan** gelir.
> Bir uygulamanın içinde ortak kodun kopyası tutulmaz; yeni ortak ihtiyaç önce pakete eklenir.

```
packages/
  types/    @repo/types   API sözleşmesi: enum'lar, sabitler, istek/yanıt tipleri (backend + tüm istemciler)
  http/     @repo/http    HTTP istemcisi, oturum (auth store), auth API'si, React Query varsayılanları
  ui/       @repo/ui      shadcn bileşenleri, ortak bileşenler, uygulama iskeleti, tema token'ları
  config/   @repo/config  Ortak TypeScript ve ESLint yapılandırması
```

## @repo/types — API sözleşmesi

Backend (NestJS) ve tüm istemciler aynı dosyalardan okur; yol, başlık adı ya da sınır değişirse tek yerden değişir.

| Dosya | İçerik |
|-------|--------|
| `enums.ts` | Durum/rol/tip enum'ları ve `*_VALUES` listeleri |
| `api.ts` | `API_PREFIX`, `API_TIMEOUT_MS`, `LANG_HEADER`, `AUTH_SESSION_HEADER`, `AUTH_SESSIONS`, `refreshCookieName()`, `AUTH_ROUTES`, `CREDENTIAL_ROUTES`, `PASSWORD_MIN_LENGTH` / `PASSWORD_MAX_LENGTH`, `RESET_PASSWORD_PATHS` / `RESET_PASSWORD_TOKEN_PARAM` (maildeki sıfırlama bağlantısı ↔ panel rotası) |
| `auth.ts` | `TokenPair`, `TokenResponse`, `AuthUserProfile`, `AuthResult`, `ProfileUpdateInput`, `ChangePasswordInput`, `PartnerSelfProfile`, `PartnerLoginResult` |
| `firmware.ts` | `FirmwareVersion`, `FirmwareRollout`, `CreateRolloutInput`, `CreateRolloutResult`, `FirmwareUpdateRecord`, `RolloutDetail`, `FirmwareDetail`, `WebhookDelivery`, teslimat `limit` sınırları |
| `contracts.ts` | `ApiResponse<T>`, `MongoEntity`, `Animal` |

**Tüketim biçimi**

- **Vite uygulamaları ve React paketleri** kaynağı doğrudan okur: TypeScript `customConditions: ["@repo/source"]`
  (ortak tsconfig tabanında), Vite `resolve.alias`. Derlenmiş `dist/` beklenmez, bayatlama olmaz.
- **API (NestJS) ve mobil (Metro)** derlenmiş `dist/` çıktısını kullanır. Bu çıktı otomatik üretilir:
  kök `postinstall` (`npm install` sonrası) ve API'nin `prebuild` / `prestart*` / `pretest` / `premigrate`
  script'leri `build:types` çalıştırır. Geliştirirken tipleri sık değiştiriyorsanız `npm run dev:types`
  (watch) açık tutun.

Backend şemasına/DTO'suna alan eklendiğinde buradaki sözleşme tipi **aynı PR'da** güncellenir.

## @repo/http — HTTP ve oturum

Çekirdek (`@repo/http`) platformdan bağımsızdır: `window`, depolama, bildirim ve yönlendirme dışarıdan verilir;
React Native'de aynen çalışır. Tarayıcı bağlayıcıları ayrı giriştedir (`@repo/http/web`).

| Dışa aktarım | Görev |
|--------------|-------|
| `createHttpClient(options)` | Axios istemcisi: zarf açma (`{ success, message, data }` → `data`), `x-lang`, 401'de tekil sessiz refresh, mutasyon bildirimleri. `transport: { mode: 'cookie' \| 'body' }` |
| `createAuthStore<TProfile>(options)` | Tek biçimli oturum store'u: `accessToken`, `refreshToken`, `profile` + `setSession` / `setAccessToken` / `setTokens` / `setProfile` / `clear` |
| `createAuthApi(http)` | `login`, `register`, `partnerLogin`, `logout`, `changePassword`, `forgotPassword`, `resetPassword`, `getProfile`, `updateProfile` |
| `createAppQueryClient(overrides?)` | Ortak React Query varsayılanları (`retry: 1`, `staleTime: 30 sn`) |
| `createPersistHydratedHook(...stores)` | Kalıcı store'lar yüklenene kadar guard'ların beklemesi için |
| `@repo/http/web` → `createWebSession()` | Bir tarayıcı oturumunun tamamını kurar: store + http + auth API + `logout` + sekmeler arası eşitleme + Web Locks |

**Kullanım**

- Web: `apps/web/src/core/api/session.ts` → `userSession` (`session: 'user'`) ve `partnerSession` (`session: 'partner'`).
- Admin: `apps/admin/src/core/api/session.ts` → `adminSession` (`session: 'admin'`).
- Mobil: `apps/mobile/src/api/http.ts` → çekirdek `createHttpClient` (`mode: 'body'`, taban adres `EXPO_PUBLIC_API_URL`),
  `apps/mobile/src/store/authStore.ts` → `createAuthStore` (`persistTokens: true`, SecureStore destekli depo).

Refresh sonucu üç durumludur: **ok** (istek yeni token'la tekrarlanır), **invalid** (sunucu 401/403 dedi → oturum kapanır),
**transient** (ağ hatası / 429 / 5xx → oturum **korunur**, istek hata olarak sonuçlanır).

## @repo/ui — arayüz

- shadcn/ui bileşenleri (`components/`), ortak bileşenler (`components/common/`: DataTable, PageHeader, ConfirmDialog,
  PasswordInput, **ChangePasswordCard**, **ForgotPasswordForm**, **ResetPasswordForm** ...), durum rozeti eşlemeleri (`lib/statusVariants.ts`), tema token'ları (`styles/index.css`).
- **Uygulama iskeleti** (`components/app/`): `AppShell` (tooltip + kök hata sınırı + lazy yedeği + toast),
  `SidebarAppLayout` (kenar çubuğu + başlık + sayfa alanı), `RouteErrorBoundary`, `RouteFallback`, `SessionGate`
  (korumalı rota), `SidebarUserMenu` (kullanıcı kutusu: hesap, dil, çıkış). Web (bireysel + partner) ve admin aynı
  bileşenleri kullanır; her panel yalnızca kendi kenar çubuğunu, rotalarını ve metinlerini verir.
- **i18n sözleşmesi** (`i18n-contract.ts` → `UiTranslations`): paylaşımlı bileşenlerin beklediği anahtarlar. Web
  `tr/common.json`'ı, admin sabit Türkçe kaynağını bu tipe karşı derleme zamanında doğrular.

## @repo/config — araç yapılandırması

- `tsconfig/react-app.json` (web, admin), `tsconfig/react-library.json` (ui, http), `tsconfig/vite-node.json`.
- `eslint/react.mjs` → `createReactConfig({ tsconfigRootDir })`.

Uygulamalar bu dosyaları göreli yolla genişletir (`extends: "../../packages/config/tsconfig/react-app.json"`).

## Kök script'ler

| Komut | Görev |
|-------|-------|
| `npm run typecheck` | Tipleri derler, sonra tüm workspace'lerde tip kontrolü |
| `npm run lint` | web, admin, mobil, `@repo/ui`, `@repo/http` |
| `npm run test` | Testi olan workspace'ler (API jest; web, admin, `@repo/http` vitest) |
| `npm run test:e2e` | API e2e — bellek içi MongoDB replica set, gerçek veritabanına dokunmaz |
| `npm run build` | Tipler + API + web + admin |
| `npm run dev:types` | `@repo/types` watch derlemesi |

## Bilerek uygulama içinde bırakılanlar

- Özelliğe özgü tipler/servisler/sorgu anahtarları (`features/<alan>/`): web ve admin aynı varlığın farklı
  uçlarını ve alanlarını kullanır (ör. çiftçi cihaz listesi ↔ admin envanteri); zorla birleştirmek iki paneli birbirine bağlar.
- Rota tanımları, kenar çubuğu içerikleri, sayfa metinleri.
- Mobil arayüz bileşenleri: React Native ayrı bir bileşen ağacıdır (`@repo/ui` DOM/Radix tabanlıdır). Mobil,
  `@repo/types` ve `@repo/http` çekirdeğini paylaşır; tema token değerleri web ile aynı settir.
