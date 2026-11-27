# Mobil Uygulama — `apps/mobile`

Bireysel/kurumsal **çiftçi** kullanıcıları için Expo (React Native) uygulaması.
Web ile aynı REST API'yi (`/api`) tüketir, aynı token setini ve i18n altyapısını paylaşır.

## Teknoloji

- **Expo + React Native**, `expo-router` ile dosya tabanlı yönlendirme (`src/app/`)
- **Kendi tasarım sistemi** (`src/ui/` + `src/global.css` token'ları, yalnız açık tema); stil hattı **Uniwind**
  (Tailwind v4). Form kontrolleri / sheet / grafik için `panelui-native`
- React Query + Zustand, RHF + Zod
- i18n: 6 dil `tr, en, de, az, es, ru` (`src/i18n/locales/`); ilk açılışta cihaz dili (`expo-localization`), desteklenmiyorsa `en`
- İkon: yalnız platformun sekme çubuğu ikonları (bkz. Tasarım dili)

## Rotalar (`src/app/`)

| Rota | Ekran | Tükettiği API |
|------|-------|----------------|
| `login`, `register`, `onboarding` | Kimlik akışı | [auth](../api/auth.md) |
| `forgot-password` | Şifremi unuttum — sıfırlama bağlantısı ister; yeni şifre maildeki **web** bağlantısında (`/reset-password`) belirlenir, uygulamada derin bağlantı yok | [auth](../api/auth.md) `POST /auth/forgot-password` |
| `(app)/` dashboard | Özet | [dashboard](../api/dashboard.md) |
| `(app)/` farms | Çiftlikler | [farms](../api/farms.md), [cities](../api/cities.md) |
| `(app)/` animals | Hayvanlar + detay (son telemetri + geçmiş grafiği) | [animals](../api/animals.md) |
| `(app)/` devices | Cihazlar — ekleme `POST /devices/claim` (cihaz kodu + aktivasyon kodu), atama | [devices](../api/devices.md) |
| `(app)/` settings | Profil + dil seçimi + çıkış | [auth](../api/auth.md) |

`(app)/` grubu kimlik doğrulaması gerektirir (JWT + refresh — web ile aynı sözleşme).

### Navigasyon mimarisi
- `(app)/_layout.tsx` = **native Stack** (auth guard burada). Sekmeler `(app)/(tabs)/` grubunda (`NativeTabs`);
  her sekme kendi klasöründe (`(home)`, `farms`, `animals`, `devices`, `settings`) ve kendi native Stack'ini
  taşır (`TabStack`) — sekme kökü başlığını oradan alır (iOS'ta büyük başlık).
- **Detay ve form sayfaları `(app)` Stack seviyesindedir** (`animals/[id]`, `animals/new`, `animals/edit/[id]`)
  → sekmelerin üzerine gelir, sekme çubuğu görünmez. Formlar `presentation: 'modal'` (alttan açılır, başlıkta
  "İptal", kaydet butonu formun sonunda).
- **Büyük ekle/düzenle formları sayfadır** (hayvan). Küçük formlar ve seçimler (çiftlik, cihaz ekle/ata, şifre,
  dil, çiftlik değiştir) `BottomSheet`'tir.
- **Detay sayfası yerleşimi:** kimlik bloğu (ad, küpe no · ırk, durum) → son ölçümler → grafik → temel bilgiler
  → cihaz → işlem grubu (Düzenle, Sil). Örnek: `AnimalDetailContainer`.
- **Düzenleme formu** kayıt yüklenmeden gösterilmez; yüklenemezse hata + tekrar dene (boş form "yeni kayıt"
  olarak gönderilmez).

## Dizin yapısı

```
src/
  app/                    expo-router rotaları ((app)/, login, register, forgot-password, onboarding)
  api/                    http + authApi (paylaşımlı @repo/http çekirdeği), queryClient (focusManager + kalıcı
                          önbellek), network (onlineManager ↔ expo-network), useEventStream (SSE)
  components/             StateViews (LoadingView, ErrorView, EmptyView, ListSkeleton), ConfirmDialog (useConfirm),
                          PasswordInput, ConnectionBanner
  ui/                     tasarım sistemi: Screen, Section/Row, Stat, StatusText, ActionSheet, colors
  features/<domain>/      animals, farms, devices, auth, dashboard, cities
  i18n/                   locales + config
  lib/                    icons (yalnız parola "gizle" glifi)
  store/                  authStore (+ authStorage), farmStore, session (resetSession)
```

## Tasarım dili

Mobilin **kendi tasarım sistemi** vardır: token'lar `src/global.css`, yapı taşları `src/ui/`. İlkeler:

1. **Yalnızca açık tema.** `app.json` `userInterfaceStyle: "light"`, kökte `PanelUITheme.setTheme('light')`;
   `global.css`'te `dark` varyantı bilerek açık değerleri taşır — sistem koyu modda olsa da arayüz açık kalır.
2. **Gezinme platformundur.** Başlığı native Stack çizer (iOS büyük başlık + geri kaydırma, Android toolbar);
   sekme çubuğu `NativeTabs`. Elle çizilmiş başlık / geri butonu yoktur.
3. **İkon yok.** İkon yalnız platformun sekme çubuğundadır. İçerikte yalnız işlevsel işaretler bulunur: yön oku,
   seçim işareti, parola göster/gizle. Satır başına süs ikonu, başlıkta ikon buton, ikonlu rozet eklenmez.
4. **Gruplu liste.** Her şey `Section` + `Row`: başlık dışarıda, satırlar tek yuvarlak beyaz yüzeyde, arada ince
   çizgi. Kart içinde kart, gölge, çerçeve yok.
5. **İşlemler içerikte.** Başlıkta en fazla tek **metin** aksiyonu olur ("Ekle", formda "İptal"). Düzenle/sil
   detay sayfasının sonundaki işlem grubundadır; liste satırına dokununca işlemler alttan açılır (`ActionSheet`).
   Geri alınamaz işlem kırmızı ve en altta; onayı işletim sisteminin kendi uyarısıdır (`Alert`).

### Token'lar (`src/global.css`)

Zemin `background` (açık gri), yüzey `card` (beyaz), metin `foreground` / `muted-foreground`, marka
`primary` (yeşil), durum `success` / `warning` / `destructive`, sheet içi grup `surface`. Köşe ölçeği
`--radius-*` (grup/karo `rounded-2xl`). Değerler statik hex/rgba olmalıdır. Kodda ham renk yazılmaz;
JS'te renk gerekiyorsa `useColors()` (`src/ui/colors.ts`).

### Yapı taşları (`src/ui/`)

| Bileşen | Ne için |
|---------|---------|
| `ScreenHeader` | Ekranın native başlığını bildirir (`title`, sekme kökünde `large`, `right`/`left` = `HeaderButton`) |
| `HeaderButton` | Başlıktaki düz metin aksiyonu |
| `useScreenScroll()` | Ekranın tek `ScrollView`/`FlatList`'i için ortak prop'lar (başlık altına oturma, boşluklar) |
| `useStackScreenOptions()` / `TabStack` | Native Stack başlık ayarları; her sekmenin kendi Stack'i |
| `Section` | Gruplu liste (`title`, `note`, `footer`; sheet içinde `tone="sunken"`) |
| `Row` | Satır: başlık, alt satır, sağda `value` / `trailing` / `chevron`; `tone` = `primary` / `destructive` |
| `GroupedItem` | `FlatList` öğesini gruplu görünüme sokar (ilk/son köşe, ara çizgi) |
| `Stat` / `StatGrid` | Sayı karoları (ana sayfa) |
| `StatusText` | Durum: renkli nokta + metin (dolgulu rozet yerine) |
| `ActionSheet` | Bir kaydın işlemleri — alttan açılan satırlar |
| `SheetKeyboardSpacer` | Input içeren her `BottomSheet.Content`'in **en sonuna** konur; klavye açılınca sheet aksiyonlarıyla birlikte klavyenin üstüne çıkar (PanelUI sheet'i kendisi kalkmaz) |
| `ModalPortalScope` | `presentation: 'modal'` rotaları sarar: modalın içine kendi portal host'u + gesture kökü — yoksa Select/sheet native modalın **arkasında** açılır |

`src/components/`: `StateViews` (`LoadingView` = native gösterge, `ErrorView`, `EmptyView`, `ListSkeleton`),
`ConfirmDialog` (`useConfirm` → native `Alert`; yalnız web önizlemede diyalog), `PasswordInput`.

### PanelUI'ın rolü

`panelui-native` yalnız **kontrol kütüphanesi** olarak kalır ve bu token'larla boyanır: `Input`, `Select`,
`DatePicker`, `Button`, `BottomSheet`, `Tabs`, `Chip`, `LineChart`, `Progress`, `Steps`, `Skeleton`, toast.
Sayfa iskeleti, liste, kart, rozet, başlık için PanelUI bileşeni (`ScrollHeader`, `Item`, `Frame`, `Kpi`,
`Badge`, `Card`, `Menu`, `EmptyState`) **kullanılmaz** — karşılığı `src/ui/`'dadır. Prop'lar
`.claude/skills/panelui/components/<slug>.md`'den okunur.

### Kurallar

- Yalnız semantik token sınıfları (`bg-card`, `text-muted-foreground`); `dark:` yok; `gap-*` (`space-*` değil).
- Metne CSS `uppercase` uygulanmaz (dil kuralı bilmez: TR "Bilgiler" → "BILGILER").
- Overlay'ler `open`/`onOpenChange` ile; koşullu unmount edilmez. Sheet içindeki `Select` kendi sheet'ini açar.
- **Provider sırası:** `QueryClientProvider` `PanelUIProvider`'ın **dışında** olmalı — overlay'ler PanelUI portal'ına
  çizilir; içeride olursa sheet'teki `useQuery` "No QueryClient set" verir.
- **Native modal rotası** (`presentation: 'modal'`) `ModalPortalScope` ile sarılır; Input'lu sheet'e `SheetKeyboardSpacer`.
  Klavye için `react-native-keyboard-controller` kuruludur (PanelUIProvider `KeyboardProvider`'ı kendisi takar).
- **Toast:** `src/api/http.ts` PanelUI'ın modül seviyesindeki `toast.show()`'unu çağırır; üstte ve açık bir
  `BottomSheet`'in de üstünde görünür. Yalnız mutasyonlar toast gösterir.
- **Web önizleme:** tarayıcıda platform sekme çubuğu olmadığı için `(tabs)/_layout.web.tsx` altta bir sekme
  çubuğu çizer (yalnız web); başlık da JS ile çizilir. Gerçek görünüm cihazdadır.
- **Uniwind gotcha'ları:** yeni arbitrary değer ya da `metro.config.js` / `global.css` değişikliğinden sonra dev
  sunucusu `npx expo start --clear` ile yeniden başlatılır. `global.css`'teki `@source` CSS dosyasına göredir ve
  hoisted pakete işaret eder (`../../../node_modules/panelui-native/src`).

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
- **Yenileme:** listelerde ve detayda pull-to-refresh; uygulama ön plana dönünce bayat sorgular yenilenir
  (`focusManager` ↔ `AppState`), bağlantı geri gelince de yenilenir (`onlineManager` ↔ `expo-network`).
- **Canlı telemetri (SSE):** hayvan detayı `GET /animals/:id/telemetry/stream`'e bağlanır
  (`useLiveAnimalDetail` → `src/api/useEventStream.ts`). RN'de `EventSource` olmadığı için `expo/fetch`'in akış
  gövdesi okunur (ek paket yok); token `Authorization: Bearer` başlığıyla gider. 401'de bir kez sessiz refresh +
  yeni token'la tekrar; ağ hatasında üstel geri çekilme (1 sn → 30 sn); sunucu akışı 15 dk'da kapatınca yeniden
  bağlanılır. Akış yalnız ekran odaktayken, uygulama ön plandayken (`AppState`) ve hayvana cihaz atanmışken açıktır;
  ekrandan çıkınca / arka plana geçince kapanır. Akış art arda 3 kez açılamazsa (ya da 403/404 gibi kalıcı
  hatada) **10 sn polling** yedek olarak devreye girer, akış bağlanınca durur. Bağlıyken ölçüm başlığında "Canlı"
  yazar; canlı okuma cihaz bölümünün pil/kapak/son iletişim bilgisini de günceller.
- **Telemetri geçmişi:** aralık yerel gün sınırlarıyla tam ISO zaman damgası olarak gönderilir (salt tarih
  sunucuda UTC gece yarısı sayılır ve bugünün verisi dışarıda kalır).
- **Telemetri:** ekranda yalnızca sunucudan gelen son ölçüm ve onun zamanı gösterilir; istemcide değer üretilmez.
- **Çevrimdışı önbellek:** React Query önbelleği AsyncStorage'a kalıcı yazılır
  (`@tanstack/react-query-persist-client` + `query-async-storage-persister`, anahtar `animaiot-query-cache`,
  ömür 24 saat, uygulama sürümü değişince atılır). Açılışta geri yüklenir, son bilinen veri hemen görünür ve
  çevrimiçiyse arkadan tazelenir. Telemetri geçmişi (grafik) boyut nedeniyle saklanmaz; token'lar sorgu
  önbelleğinde yoktur (SecureStore). Çıkışta (`resetSession`) disk önbelleği de silinir. Sorgular
  `networkMode: 'always'` çalışır: çevrimdışıyken duraklamaz, önbellek yoksa `ErrorView` gösterilir.
- **Bağlantı bandı:** cihaz çevrimdışıyken (`expo-network`) altta, sekme çubuğunun üstünde küçük bir şerit
  (`ConnectionBanner`) "son bilinen veriler gösteriliyor" der; dokunuşu engellemez.

## Bilinen eksikler

- Hava durumu yok: sahte veri gösteren kart kaldırıldı; gerçek hava API'si bağlanınca eklenecek.
- Çevrimdışı önbellek salt okunurdur: çevrimdışı yapılan değişiklikler kuyruğa alınmaz (mutasyon hata verir).
- ESLint yapılandırması yok (`eslint-config-expo` kurulu değil).
- `app.json` yayın kimlikleri (Android `package`, iOS `bundleIdentifier`) ve EAS `projectId` henüz gerçek değerler değil.

## Ortam ve yayın

- `EXPO_PUBLIC_API_URL` cihazdan erişilebilir olmalı (localhost değil, makine IP'si). Yayın derlemelerinde
  **https** zorunludur (Android/iOS düz http'yi varsayılan olarak engeller).
- `eas.json` development / preview / production profillerini ve profil başına API adresi yer tutucularını içerir.
- Yeni native modül eklenince Metro reload yetmez — dev/native build yeniden derlenir.
- **Expo SDK 58** (RN 0.88, React 19.3 — kökteki `overrides` web/admin ile ortak). iOS'ta Expo Go yalnız en son
  SDK'yı çalıştırır; telefondaki Expo Go güncellenince proje de `npx expo install expo@^<sdk> --fix` ile yükseltilir.
  Bağımlılıklar kökte `npm install` ile kurulur (npm workspace); RN paketleri köke hoist edilmelidir — PanelUI/Uniwind
  kökte durur ve `react-native`'i oradan çözer.

Çalıştırma detayları: [apps/mobile/README.md](../../apps/mobile/README.md)
