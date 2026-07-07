# AnimaIOT Mobile

Bireysel ve kurumsal **çiftçi** kullanıcıları için Expo (React Native) mobil uygulaması. Web (`apps/web`) ile aynı REST API'yi (`/api`) tüketir, aynı tasarım dilini ve çoklu dil altyapısını paylaşır.

## Teknoloji

- **Expo + React Native** — `expo-router` ile dosya tabanlı yönlendirme (`src/app/`)
- **NativeWind (Tailwind CSS)** — `className` ile stil; renk token'ları `src/global.css` (web ile aynı grayscale + accent felsefesi)
- **Geist** yazı tipi — web ile aynı (`@expo-google-fonts/geist`); ağırlık→aile eşlemesi `src/components/ui/text.tsx`'te
- **React Query** (veri çekme) + **Zustand** (istemci durumu)
- **React Hook Form + Zod** (formlar)
- **i18n** (`react-i18next`) — 6 dil: `tr, en, de, az, es, ru` (`src/i18n/locales/`)
- Bottom sheet: `src/components/widgets/AppBottomSheet.tsx` (çekirdek RN `Modal` + `Animated`)

## Çalıştırma

```bash
# Kök dizinden bağımlılıklar (monorepo)
npm install

# Geliştirme sunucusu (Expo Go veya dev client ile aç)
npm run start -w apps/mobile

# Platforma özel native build (native modül eklenince gerekir)
npm run android -w apps/mobile
npm run ios -w apps/mobile
```

**Expo Go vs native build:** Çoğu özellik Expo Go'da çalışır. Yeni bir **native modül** (ör. `@react-native-community/datetimepicker`) eklendiğinde dev/native build'i yeniden derlemek gerekir — sadece Metro reload yetmez.

## Ortam Değişkenleri

`apps/mobile/.env`:

- `EXPO_PUBLIC_API_URL` — Backend API taban adresi (cihazdan erişilebilir olmalı; `localhost` yerine makine IP'si).

## Dizin Yapısı

```
src/
  app/              expo-router rotaları
    (app)/          kimlik doğrulaması gerektiren sekmeler (dashboard, farms, animals, devices, settings)
    login, register, onboarding
  components/
    ui/             temel bileşenler (button, input, card, select, date-picker, text ...)
    common/         Screen, AppTabBar, ScreenHeader
    widgets/        AppBottomSheet, StatCard, OptionListSheet, LanguagePickerSheet ...
  features/<domain>/ hooks / services / schemas / types / components (animals, farms, devices, auth, dashboard, cities)
  i18n/             locales/<dil>/<namespace>.json + config
  lib/              colors (useThemeColors), styles (softShadow), theme, utils (cn)
  store/            zustand store'ları (auth, farm)
```

## Konvansiyonlar (kısa)

- **Renk:** RN prop'larına (Ionicons `color`, `placeholderTextColor`) `rgb(var(--token))` verilmez — `useThemeColors()` (`src/lib/colors.ts`) kullanılır. className tarafında semantic token (`bg-primary`, `text-muted-foreground`).
- **Radius:** Tasarım sistemi ölçeği — kartlar `rounded-lg`, ikon rozetleri `rounded-md`; `rounded-full` yalnız avatar/nokta/pill.
- **Yazı tipi:** Ağırlık sınıfları (`font-bold` vb.) `Text` sarmalayıcısında doğru Geist ailesine eşlenir; yeni ağırlık gerekirse hem `app/_layout.tsx` `useFonts`'a hem `text.tsx`'e eklenir.
- **i18n:** Kullanıcıya görünen her metin `t('key')` ile gelir; yeni metin 6 dile de eklenir (hardcoded string yok).
- **Auth:** JWT access + refresh; `src/api` HTTP istemcisi 401'de sessiz refresh dener.
- Kod ve değişken adları İngilizce, yorumlar Türkçe.

Genel proje mimarisi için kök [README](../../README.md) ve API detayları için [apps/api/README](../api/README.md).
