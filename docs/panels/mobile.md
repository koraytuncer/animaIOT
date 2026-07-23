# Mobil Uygulama — `apps/mobile`

Bireysel/kurumsal **çiftçi** kullanıcıları için Expo (React Native) uygulaması.
Web ile aynı REST API'yi (`/api`) tüketir, aynı tasarım dilini ve i18n altyapısını paylaşır.

## Teknoloji

- **Expo + React Native**, `expo-router` ile dosya tabanlı yönlendirme (`src/app/`)
- **NativeWind** (Tailwind) — token'lar `src/global.css` (web ile aynı grayscale + accent felsefesi)
- **Geist** fontu (`@expo-google-fonts/geist`) — ağırlık→aile eşlemesi `src/components/ui/text.tsx`
- React Query + Zustand, RHF + Zod
- i18n: 6 dil `tr, en, de, az, es, ru` (`src/i18n/locales/`)
- Bottom sheet: `AppBottomSheet` — çekirdek RN `Modal` + `Animated` (gorhom kullanılmaz)

## Rotalar (`src/app/`)

| Rota | Ekran | Tükettiği API |
|------|-------|----------------|
| `login`, `register`, `onboarding` | Kimlik akışı | [auth](../api/auth.md) |
| `(app)/` dashboard | Özet | [dashboard](../api/dashboard.md) |
| `(app)/` farms | Çiftlikler | [farms](../api/farms.md), [cities](../api/cities.md) |
| `(app)/` animals | Hayvanlar + detay | [animals](../api/animals.md) |
| `(app)/` devices | Cihazlar | [devices](../api/devices.md) |
| `(app)/` settings | Ayarlar + dil seçimi | [auth](../api/auth.md) |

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
  components/ui/          button, input, card, select, date-picker, text ...
  components/common/      Screen, AppTabBar, ScreenHeader
  components/widgets/     AppBottomSheet, StatCard, ListRow, OptionListSheet, LanguagePickerSheet ...
  features/<domain>/      animals, farms, devices, auth, dashboard, cities
  i18n/                   locales + config
  lib/                    colors (useThemeColors), styles, theme, utils (cn)
```

## Mobil'e özgü kurallar

- RN prop'larına `rgb(var(...))` verilmez — renkler `useThemeColors` (`src/lib/colors.ts`) üzerinden.
- Radius ölçeği: kartlar `rounded-lg`, rozetler `rounded-md`; `xl/2xl/3xl` kullanılmaz.
- **İkon: yalnızca `lucide-react-native`** (proje geneli kural). `@expo/vector-icons` / MaterialCommunityIcons kullanılmaz — font tabanlı setler RN'de yüklenmezse görünmez.
- **Gölge politikası — stock RNR:** yüzey gölgesi yalnızca `<Card>`'ın gömülü `shadow-sm`'i üzerinden gelir. `style={softShadow}` gibi ek/ikinci gölge katmanı yasak (çift gölge → soluk, tutarsız görünüm). Kart yüzeyi gereken her yerde elle `<View border bg-card>` değil `<Card>` kullanılır.
- **Liste verisi = satır, kart değil:** kayıt listeleri (`farms/animals/devices`) `ListRow` + `ItemSeparatorComponent={ListRowSeparator}` ile gösterilir (iOS/Material "list row" deseni). Her kayıt için ayrı kart kullanılmaz; kart yalnızca içerik-zengin/heterojen bloklar içindir (dashboard özeti, detay panelleri).
- `EXPO_PUBLIC_API_URL` cihazdan erişilebilir olmalı (localhost değil, makine IP'si).
- Yeni native modül eklenince Metro reload yetmez — dev/native build yeniden derlenir.

Çalıştırma detayları: [apps/mobile/README.md](../../apps/mobile/README.md)
