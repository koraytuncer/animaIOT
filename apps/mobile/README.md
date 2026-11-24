# AnimaIOT Mobile

Bireysel ve kurumsal **çiftçi** kullanıcıları için Expo (React Native) mobil uygulaması. Web (`apps/web`) ile aynı REST API'yi (`/api`) tüketir, aynı tasarım dilini ve çoklu dil altyapısını paylaşır.

## Teknoloji

- **Expo + React Native** — `expo-router` ile dosya tabanlı yönlendirme (`src/app/`)
- **NativeWind (Tailwind CSS)** — `className` ile stil; renk token'ları `src/global.css` (web ile aynı grayscale + accent felsefesi)
- **Geist** yazı tipi — web ile aynı (`@expo-google-fonts/geist`); ağırlık→aile eşlemesi `src/components/ui/text.tsx`'te
- **React Query** (veri çekme) + **Zustand** (istemci durumu)
- **React Hook Form + Zod** (formlar)
- **i18n** (`react-i18next`) — 6 dil: `tr, en, de, az, es, ru` (`src/i18n/locales/`)
- Bottom sheet: `src/components/widgets/AppBottomSheet.tsx` (çekirdek RN `Modal` + `Animated`); satır aksiyonları `ActionSheet`
- İkon: yalnızca Lucide (`lucide-react-native`)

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

- `EXPO_PUBLIC_API_URL` — Backend API taban adresi (cihazdan erişilebilir olmalı; `localhost` yerine makine IP'si). Yayın derlemelerinde `https` zorunlu; EAS profilleri `eas.json`'da.

## Dizin Yapısı

```
src/
  app/              expo-router rotaları
    (app)/          kimlik doğrulaması gerektiren sekmeler (dashboard, farms, animals, devices, settings)
    login, register, onboarding
  components/
    ui/             temel bileşenler (button, input, card, select, date-picker, text ...)
    common/         Screen, AppTabBar, ScreenHeader
    widgets/        AppBottomSheet, ActionSheet, ListRow/ListGroup, ErrorState, StatCard, OptionListSheet ...
  features/<domain>/ hooks / services / schemas / types / components (animals, farms, devices, auth, dashboard, cities)
  i18n/             locales/<dil>/<namespace>.json + config
  lib/              theme (ham renkler), colors (useThemeColors), styles (FIELD_CLASS), utils (cn)
  store/            zustand store'ları (auth + SecureStore adaptörü, farm) ve resetSession
```

## Konvansiyonlar (kısa)

- **Düz tasarım:** Kart, gölge ve elevation yok. Yüzeyler `bg-secondary` dolgu + `rounded-lg`; satırlar arası inset hairline (`ListGroup` / `ListSeparator`). Form alanları çerçevesiz `bg-secondary` (`FIELD_CLASS`).
- **Renk:** Ham renk yalnızca `src/lib/theme.ts`'te. RN prop'larına (ikon `color`, `placeholderTextColor`, SVG `stroke`) `rgb(var(--token))` verilmez — `useThemeColors()` (`src/lib/colors.ts`) kullanılır. className tarafında semantic token (`bg-secondary`, `text-muted-foreground`).
- **Radius:** yüzeyler `rounded-lg`, rozet/ikon karosu/çip `rounded-md`; `rounded-full` yalnız avatar/nokta/ilerleme çubuğu; `xl/2xl/3xl` yok.
- **Yazı tipi:** Ağırlık sınıfları (`font-bold` vb.) `Text` sarmalayıcısında doğru Geist ailesine eşlenir; yeni ağırlık gerekirse hem `app/_layout.tsx` `useFonts`'a hem `text.tsx`'e eklenir.
- **i18n:** Kullanıcıya görünen her metin `t('key')` ile gelir; yeni metin 6 dile de eklenir (hardcoded string yok).
- **Auth:** JWT access + refresh; `src/api` HTTP istemcisi 401'de sessiz refresh dener. Token'lar `expo-secure-store`'da; çıkışta `resetSession()` önbelleği de temizler.
- **Hata/bildirim:** Sorgu hataları ekranda `ErrorState` ile gösterilir; toast yalnız mutasyonlar içindir.

Ayrıntı ve bilinen eksikler: [docs/panels/mobile.md](../../docs/panels/mobile.md)
- Kod ve değişken adları İngilizce, yorumlar Türkçe.

Genel proje mimarisi için kök [README](../../README.md) ve API detayları için [apps/api/README](../api/README.md).
