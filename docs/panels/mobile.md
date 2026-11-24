# Mobil Uygulama — `apps/mobile`

Bireysel/kurumsal **çiftçi** kullanıcıları için Expo (React Native) uygulaması.
Web ile aynı REST API'yi (`/api`) tüketir, aynı token setini ve i18n altyapısını paylaşır.

## Teknoloji

- **Expo + React Native**, `expo-router` ile dosya tabanlı yönlendirme (`src/app/`)
- **NativeWind** (Tailwind) — token'lar `src/global.css` (web `index.css` ile aynı set, sRGB karşılıkları)
- **Geist** fontu (`@expo-google-fonts/geist`) — ağırlık→aile eşlemesi `src/components/ui/text.tsx`; `TextInput` için `font-geist`
- React Query + Zustand, RHF + Zod
- i18n: 6 dil `tr, en, de, az, es, ru` (`src/i18n/locales/`); ilk açılışta cihaz dili (`expo-localization`), desteklenmiyorsa `en`
- İkon: yalnızca **Lucide** (`lucide-react-native`)
- Bottom sheet: `AppBottomSheet` — çekirdek RN `Modal` + `Animated` (harici bottom-sheet kütüphanesi kullanılmaz)

## Rotalar (`src/app/`)

| Rota | Ekran | Tükettiği API |
|------|-------|----------------|
| `login`, `register`, `onboarding` | Kimlik akışı | [auth](../api/auth.md) |
| `(app)/` dashboard | Özet | [dashboard](../api/dashboard.md) |
| `(app)/` farms | Çiftlikler | [farms](../api/farms.md), [cities](../api/cities.md) |
| `(app)/` animals | Hayvanlar + detay (son telemetri + geçmiş grafiği) | [animals](../api/animals.md) |
| `(app)/` devices | Cihazlar — ekleme `POST /devices/claim` (cihaz kodu + aktivasyon kodu), atama | [devices](../api/devices.md) |
| `(app)/` settings | Profil + dil seçimi + çıkış | [auth](../api/auth.md) |

`(app)/` grubu kimlik doğrulaması gerektirir (JWT + refresh — web ile aynı sözleşme).

### Navigasyon mimarisi
- `(app)/_layout.tsx` = **Stack** (auth guard burada). Sekmeler `(app)/(tabs)/` grubunda (Tabs + özel `AppTabBar`).
- **Detay ve form sayfaları Stack seviyesindedir** (`(app)/animals/[id].tsx`, `animals/new.tsx`, `animals/edit/[id].tsx`) → tab'ların üzerine **kayarak** gelir ve alt bar otomatik gizlenir.
- **Büyük ekle/düzenle formları tam ekran sayfadır** (bottom sheet değil). Küçük/hızlı seçimler (dil, çiftlik değiştir, cihaz ata) bottom sheet kalır.
- **Form sayfalarında aksiyon butonları sabit footer'dadır** (`border-t` + safe-area padding) — içerikle kaymaz.
- **Detay sayfası yerleşimi:** tam genişlik görsel hero + üzerine binen yuvarlak aksiyonlar (geri/düzenle/sil) + hero üstüne kıvrılan içerik yüzeyi (üst köşe 20px — `AppBottomSheet` ile aynı chrome). Örnek: `AnimalDetailContainer`.
- **Ana sayfa hava kartı** (`WeatherCard`): mock veriyle çalışır, hava API'sı bağlanınca gerçek veriye geçer; kartın başlığı aktif **çiftlik seçicisidir** (`FarmSwitcher variant="inline"`).

## Dizin yapısı

```
src/
  app/                    expo-router rotaları ((app)/, login, register, onboarding)
  api/                    http + authApi (paylaşımlı @repo/http çekirdeği), queryClient (focusManager)
  components/ui/          button, input, card (düz yüzey), select, date-picker, text, toast ...
  components/common/      Screen, AppTabBar, ScreenHeader (+ HeaderIconButton)
  components/widgets/     AppBottomSheet, ActionSheet, ListRow/ListGroup/InfoRow, ErrorState,
                          EmptyState, StatCard, StatusBadge, OptionListSheet, LanguagePickerSheet
  features/<domain>/      animals, farms, devices, auth, dashboard, cities
  i18n/                   locales + config
  lib/                    theme (ham renkler), colors (useThemeColors), styles (FIELD_CLASS), utils (cn)
  store/                  authStore (+ authStorage), farmStore, session (resetSession)
```

## Tasarım dili (düz / flat)

Mobilde **kart, gölge ve elevation yoktur**.

- **Yüzey:** içerik `bg-secondary` dolgulu `rounded-lg` alanlarda gruplanır; çerçeve çizilmez.
- **Satır grupları:** `ListGroup` + `ListRow` / `InfoRow` / `ProfileRow`; satırlar arası **inset hairline**
  (`ListSeparator`, `h-hairline bg-border`). FlatList'te `rowPosition()` ilk/son satırı yuvarlar.
- **Satır aksiyonları:** satıra sıkıştırılmış ikon butonları yerine `RowMoreButton` → `ActionSheet`.
- **Form alanları:** çerçevesiz `bg-secondary` dolgu (`FIELD_CLASS`); formlar `bg-background` üzerinde durur.
- **Radius ölçeği:** yüzeyler `rounded-lg`, rozet/ikon karosu/çip `rounded-md`; `rounded-full` yalnız avatar,
  nokta ve ilerleme çubuğu. `rounded-xl/2xl/3xl` ve sayısal radius kullanılmaz.
- **Renk:** className'de yalnızca semantik token (`bg-secondary`, `text-muted-foreground`, `text-success` ...).
  Ham renk yalnızca `src/lib/theme.ts`'te yazılır; RN prop'larına (ikon `color`, `placeholderTextColor`,
  SVG `stroke`) renk `useThemeColors()` ile verilir — `rgb(var(...))` verilmez. Grafik serileri `chart1..5`,
  sheet karartması `overlay` token'ıdır.
- **Sekme çubuğu:** `bg-secondary` kapsül, aktif sekme `bg-background` kutu (segmented control); gölge yoktur.
- **Gezinme:** sekmeler `(app)/(tabs)` grubundadır; hayvan detayı ve hayvan ekle/düzenle (`animals/new`,
  `animals/edit/[id]`) Stack üzerinde tam ekran açılır, alt bar gizlenir. Hayvan düzenleme/silme detay sayfasındadır.

## Veri ve oturum davranışı

- **Paylaşımlı çekirdek:** HTTP istemcisi, auth store'u, auth API'si ve React Query varsayılanları web/admin ile
  aynı paketten gelir (`@repo/http`; sözleşme tipleri `@repo/types`) — uygulamada kopyası yoktur
  ([packages.md](../packages.md)). Mobil yalnızca kendi bağlayıcılarını verir: taban adres
  (`EXPO_PUBLIC_API_URL`), SecureStore destekli depo, toast, `router.replace('/login')`.
- **Gövde akışı (cookie yok):** mobil `x-auth-session` başlığı göndermez; token çifti gövdede gelir ve
  refresh/logout isteklerinde `{ refresh_token }` gövdede gönderilir ([api/auth.md](../api/auth.md)).
- **Token saklama:** access/refresh token `expo-secure-store` (Keychain/Keystore), profil AsyncStorage'da
  (`store/authStorage.ts`). Eski sürümün AsyncStorage'daki token'ları ilk okumada güvenli depoya taşınır;
  eski alan adlarıyla (`token` / `user`) yazılmış kayıt oturum korunarak yeni biçime çevrilir.
- **Şifre değiştirme:** Ayarlar → Güvenlik → `ChangePasswordSheet` (`POST /auth/change-password`). Dönen yeni
  token çifti hemen saklanır; diğer cihazlardaki oturumlar kapanır.
- **Geçici hatalar:** refresh sırasında ağ hatası / 429 / 5xx oturumu kapatmaz (kırsalda zayıf bağlantı);
  yalnızca sunucu refresh token'ı reddederse login'e dönülür.
- **Çıkış / 401:** `resetSession()` token + aktif çiftlik + React Query önbelleğini birlikte temizler.
- **Hata durumları:** liste/detay/dashboard sorgusu başarısız olursa `ErrorState` (tekrar dene) gösterilir;
  çiftlik listesi alınamazsa kullanıcı onboarding'e atılmaz, çevrimdışı ekranı gösterilir.
- **Bildirim (toast):** yalnızca mutasyonlar toast gösterir; arka plan GET/polling hataları toast üretmez.
  Toast kök layout'ta mutlak konumlu bir görünümdür (Modal değil, dokunuşları engellemez).
- **Yenileme:** listelerde ve detayda pull-to-refresh; uygulama ön plana dönünce bayat sorgular yenilenir
  (`focusManager` ↔ `AppState`). Hayvan detayındaki 10 sn'lik telemetri yenilemesi yalnız ekran odaktayken çalışır.
- **Telemetri:** ekranda yalnızca sunucudan gelen son ölçüm ve onun zamanı gösterilir; istemcide değer üretilmez.
  Gerçek zamanlı akış (SSE) mobilde yoktur — bkz. "Bilinen eksikler".

## Bilinen eksikler

- Ana sayfadaki hava durumu kartı (`WeatherCard`) şimdilik sabit örnek veri gösterir; hava durumu API'si
  bağlanınca gerçek veriye geçecek.
- Çevrimdışı önbellek (kalıcı sorgu önbelleği) ve bağlantı durumu bandı yok — `@react-native-community/netinfo`,
  `@tanstack/react-query-persist-client`, `@tanstack/query-async-storage-persister` kurulunca eklenecek.
- SSE ile canlı telemetri yok (RN'de `fetch` akışı için ek paket gerekir); şimdilik 10 sn polling.
- ESLint yapılandırması yok (`eslint-config-expo` kurulu değil).
- `app.json` yayın kimlikleri (Android `package`, iOS `bundleIdentifier`) ve EAS `projectId` henüz gerçek değerler değil.

## Ortam ve yayın

- `EXPO_PUBLIC_API_URL` cihazdan erişilebilir olmalı (localhost değil, makine IP'si). Yayın derlemelerinde
  **https** zorunludur (Android/iOS düz http'yi varsayılan olarak engeller).
- `eas.json` development / preview / production profillerini ve profil başına API adresi yer tutucularını içerir.
- Yeni native modül eklenince Metro reload yetmez — dev/native build yeniden derlenir.

Çalıştırma detayları: [apps/mobile/README.md](../../apps/mobile/README.md)
