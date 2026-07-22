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

## Dizin yapısı

```
src/
  app/                    expo-router rotaları ((app)/, login, register, onboarding)
  components/ui/          button, input, card, select, date-picker, text ...
  components/common/      Screen, AppTabBar, ScreenHeader
  components/widgets/     AppBottomSheet, StatCard, OptionListSheet, LanguagePickerSheet ...
  features/<domain>/      animals, farms, devices, auth, dashboard, cities
  i18n/                   locales + config
  lib/                    colors (useThemeColors), styles, theme, utils (cn)
```

## Mobil'e özgü kurallar

- RN prop'larına `rgb(var(...))` verilmez — renkler `useThemeColors` (`src/lib/colors.ts`) üzerinden.
- Radius ölçeği: kartlar `rounded-lg`, rozetler `rounded-md`; `xl/2xl/3xl` kullanılmaz.
- `EXPO_PUBLIC_API_URL` cihazdan erişilebilir olmalı (localhost değil, makine IP'si).
- Yeni native modül eklenince Metro reload yetmez — dev/native build yeniden derlenir.

Çalıştırma detayları: [apps/mobile/README.md](../../apps/mobile/README.md)
