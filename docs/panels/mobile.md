# Mobil Uygulama — `apps/mobile`

Bireysel/kurumsal **çiftçi** kullanıcıları için Expo (React Native) uygulaması.
Web ile aynı REST API'yi (`/api`) tüketir, aynı token setini ve i18n altyapısını paylaşır.

## Teknoloji

- **Expo + React Native**, `expo-router` ile dosya tabanlı yönlendirme (`src/app/`)
- **PanelUI** (`panelui-native`) — arayüzün tamamı; stil hattı **Uniwind** (Tailwind v4), token'lar `panelui-native/theme.css`
- React Query + Zustand, RHF + Zod
- i18n: 6 dil `tr, en, de, az, es, ru` (`src/i18n/locales/`); ilk açılışta cihaz dili (`expo-localization`), desteklenmiyorsa `en`
- İkon: PanelUI ikon seti + PanelUI `icon()` fabrikasıyla Hugeicons alan ikonları (`src/lib/icons.tsx`)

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
- `(app)/_layout.tsx` = **Stack** (auth guard burada). Sekmeler `(app)/(tabs)/` grubunda (`NativeTabs` — platformun kendi sekme çubuğu).
- **Detay ve form sayfaları Stack seviyesindedir** (`(app)/animals/[id].tsx`, `animals/new.tsx`, `animals/edit/[id].tsx`) → tab'ların üzerine gelir, sekme çubuğu görünmez.
- **Büyük ekle/düzenle formları tam ekran sayfadır** (hayvan). Küçük/hızlı formlar ve seçimler (çiftlik, cihaz ekle/ata, şifre, dil, çiftlik değiştir) `BottomSheet`'tir.
- **Detay sayfası yerleşimi:** `Page back` (geri + düzenle; büyük başlıkta ad, küpe no · ırk, durum `Badge`) → bölümler (son ölçümler, temel bilgiler, cihaz, grafik) → en altta sil butonu. Örnek: `AnimalDetailContainer`.
- **Ana sayfa hava kartı** (`WeatherCard`): **mock veriyle çalışır (bilinen eksik — kullanıcıya gerçek gibi görünür)**, hava API'sı bağlanınca gerçek veriye geçer. Aktif çiftlik seçici (`FarmSwitcher`) kartın üstünde ayrı bir `Item`'dır.

## Dizin yapısı

```
src/
  app/                    expo-router rotaları ((app)/, login, register, onboarding)
  api/                    http + authApi (paylaşımlı @repo/http çekirdeği), queryClient (focusManager)
  components/             PanelUI kompozisyonları: Page (ScrollHeader), StateViews (LoadingView, ErrorView,
                          EmptyView, ListSkeleton), ConfirmDialog (useConfirm), InfoRow, PasswordInput
  features/<domain>/      animals, farms, devices, auth, dashboard, cities
  i18n/                   locales + config
  lib/                    icons (PanelUI icon() + Hugeicons alan ikonları)
  store/                  authStore (+ authStorage), farmStore, session (resetSession)
```

## Tasarım dili (native)

Mobil arayüz **tamamen PanelUI** (`panelui-native`) üzerine kuruludur: başlık, sekme çubuğu, liste, form
kontrolü, sheet, toast, grafik ve boş/yükleme/hata durumları PanelUI bileşenleri ve PanelUI starter şablonunun
desenleridir. Uygulamaya ait renk, radius, tipografi sistemi ya da elle stillenmiş bileşen taklidi yoktur.
Kaynak: PanelUI agent skill'i `.claude/skills/panelui/` (`SKILL.md`, `rules/`, `recipes.md`,
`components/<slug>.md` — prop'lar buradan okunur, ezberden değil).

- **Kök:** `src/app/_layout.tsx` — tek `PanelUIProvider` (gesture kökü, temalı arka plan, overlay portal'ı,
  toast görünümü). React Navigation teması `useCSSVariable` ile canlı token'lardan kurulur, pencere rengi
  `expo-system-ui` ile, `StatusBar` `useThemeMode().mode` ile. Tema: PanelUI varsayılanı (Panel ailesi; sistemin
  açık/koyu tercihini izler), font: PanelUI varsayılanı.
- **Sekme çubuğu:** `NativeTabs` (`expo-router/unstable-native-tabs`) — iOS `UITabBar` / Android Material alt
  çubuk; ikonlar SF Symbols + Material adıyla, renkler `useCSSVariable` ile değer olarak. Etiketler `common:nav.*`.
  Web önizlemede expo-router çubuğu üstte, yalnız etiketli bir hap olarak çizer (ikon yok).
- **Ekran iskeleti:** `Page` = `ScrollHeader` — büyük başlık (+ açıklama, ör. durum rozeti) kaydırınca kompakt
  çubuğa devreder; sağdaki aksiyonlar (ör. `+`, düzenle) ve detaydaki geri butonu her zaman erişilebilir.
- **Bileşen eşlemesi:**

  | İhtiyaç | PanelUI |
  |---------|---------|
  | Liste satırı | `Item variant="outline"` (`Item.Media variant="icon"`, başlık/açıklama, sağda `Badge`) |
  | Satır aksiyonları (çiftlik, cihaz) | Satırı saran `Menu` (`Menu.Trigger` → `Menu.Item`, silme `variant="destructive"`) |
  | Bilgi/ayar grubu | `Frame` + `Frame.Header` + `Frame.Panel` + `Frame.Row` (`InfoRow`; ayar satırı `chevron`) |
  | Sayı karoları | `Kpi` (dashboard `Kpi.Group`, telemetri `Frame` içinde `surface={false}`) |
  | Durum | `Badge` (listede yalnız istisnalar; sağlık dağılımında `shape="dot"`), batarya `Meter` |
  | Eşik uyarısı | `Kpi.Icon tone="bad"` + panelin altında `Alert variant="destructive"` |
  | Boş / hata | `EmptyState` (`EmptyView`, `ErrorView` + tekrar dene `Button`) |
  | Yükleme | `Skeleton` (liste/detay/grafik), `Spinner` (tam ekran) |
  | Sheet | `BottomSheet` (`Header` sabit, `Body` kayar, `Footer`'da aksiyonlar) |
  | Onay | `Dialog` (`useConfirm`) — web önizlemede de çalışır |
  | Seçim | `Select` (uzun listede `searchable`); telefon kodu `Select` + `Input` yan yana |
  | Tarih | `DatePicker` (`presentation="bottom-sheet"`, yıl açılır listesi) |
  | Metin | `Input` (`label`, `errorMessage`, `avoidKeyboard`); parola `PasswordInput` (göz butonu `endContent`'te) |
  | Etiketli alan | `Field` + `Field.Label` + kontrol + `Field.Error` |
  | Grafik | `LineChart` (Grid/Area/Line/XAxis/YAxis/Tooltip); aralık `Tabs`, metrik `Chip` |
  | Adım göstergesi | `Steps` (kurumsal onboarding) |
  | Hesap tipi | `RadioGroup variant="card"` |
  | Bildirim | `toast.show()` |

- **Stil kuralları:** yalnız semantik token; `dark:` yok; `gap-*` (`space-*` değil); `className` yalnız yerleşim
  için; koşullu sınıf `cn()`; JS'te renk (`RefreshControl`, ikon `color`, gezinme teması) `useCSSVariable`.
  Metne CSS `uppercase` uygulanmaz (dil kuralı bilmez: TR "Bilgiler" → "BILGILER"). Animasyon yalnız Reanimated.
- **İkonlar:** PanelUI'ın kendi ikonları (`PlusIcon`, `PencilIcon`, `TrashIcon` …); PanelUI'da olmayan alan
  glifleri (pati, çiftlik, cihaz, telemetri) `src/lib/icons.tsx`'te PanelUI'ın `icon()` fabrikası + Hugeicons
  (PanelUI'ın kullandığı set) ile üretilir; renk önce prop, sonra PanelUI yüzeyi (`Button`), en son tema token'ı.
- **Overlay'ler** `open`/`onOpenChange` ile; koşullu unmount edilmez. Sheet içindeki `Select` kendi sheet'ini açar.
- **Toast:** `src/api/http.ts` PanelUI'ın modül seviyesindeki `toast.show()`'unu çağırır (hook gerekmez);
  toast'lar üstte (`placement: 'top'`) ve portal'da yeni katman olarak çizildiği için açık bir `BottomSheet`'in
  üstünde görünür (sheet formlarındaki sunucu hataları — yanlış aktivasyon kodu, yanlış mevcut şifre — dahil).
- **Uniwind gotcha'ları:** yeni arbitrary değer ya da `metro.config.js` / `global.css` değişikliğinden sonra dev
  sunucusu `npx expo start --clear` ile yeniden başlatılır. `global.css`'teki `@source` CSS dosyasına göredir ve
  hoisted pakete işaret eder (`../../../node_modules/panelui-native/src`); yanlışsa PanelUI bileşenleri stilsiz
  görünür.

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
- **Hata durumları:** liste/detay/dashboard sorgusu başarısız olursa `ErrorView` (tekrar dene) gösterilir;
  çiftlik listesi alınamazsa kullanıcı onboarding'e atılmaz, çevrimdışı ekranı gösterilir.
- **Bildirim (toast):** yalnızca mutasyonlar toast gösterir; arka plan GET/polling hataları toast üretmez.
  Toast PanelUI'ın toast görünümüdür (`PanelUIProvider` portal'ı; dokunuşları engellemez).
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
