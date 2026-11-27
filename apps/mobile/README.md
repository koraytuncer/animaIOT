# AnimaIOT Mobile

Bireysel ve kurumsal **çiftçi** kullanıcıları için Expo (React Native) mobil uygulaması. Web (`apps/web`) ile aynı REST API'yi (`/api`) ve çoklu dil altyapısını paylaşır. Arayüz uygulamanın **kendi tasarım sistemiyle** (`src/ui/`, yalnız açık tema, native başlık ve sekme çubuğu) kurulur.

## Teknoloji

- **Expo + React Native** — `expo-router` ile dosya tabanlı yönlendirme (`src/app/`)
- **Tasarım sistemi** — `src/ui/` (`Section`/`Row`, `Stat`, `StatusText`, `ActionSheet`, `ScreenHeader`) + `src/global.css` token'ları; yalnız açık tema
- **Uniwind** (Tailwind CSS v4) — `className` stil hattı
- **PanelUI** (`panelui-native`) — yalnız kontroller: `Input`, `Select`, `DatePicker`, `Button`, `BottomSheet`, `Tabs`, `Chip`, `LineChart`, toast
- **Başlık:** native Stack (iOS büyük başlık, Android toolbar)
- **Sekme çubuğu:** `NativeTabs` (`expo-router/unstable-native-tabs`) — platformun kendi çubuğu
- **React Query** (veri çekme) + **Zustand** (istemci durumu)
- **React Hook Form + Zod** (formlar; PanelUI kontrolleri `Controller` ile bağlanır)
- **i18n** (`react-i18next`) — 6 dil: `tr, en, de, az, es, ru` (`src/i18n/locales/`)
- İkon: yalnız platformun sekme çubuğu ikonları; içerikte süs ikonu yok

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

**Expo Go vs native build:** Çoğu özellik Expo Go'da çalışır. Yeni bir **native modül** eklendiğinde dev/native build'i yeniden derlemek gerekir — sadece Metro reload yetmez.

## Ortam Değişkenleri

`apps/mobile/.env`:

- `EXPO_PUBLIC_API_URL` — Backend API taban adresi (cihazdan erişilebilir olmalı; `localhost` yerine makine IP'si). Yayın derlemelerinde `https` zorunlu; EAS profilleri `eas.json`'da.

## Dizin Yapısı

```
src/
  app/              expo-router rotaları
    (app)/          kimlik doğrulaması gerektiren sekmeler (dashboard, farms, animals, devices, settings)
    login, register, onboarding
  components/       StateViews (Loading/Error/Empty/ListSkeleton), ConfirmDialog (useConfirm), PasswordInput
  ui/               tasarım sistemi: Screen (ScreenHeader, HeaderButton, useScreenScroll), Section/Row, Stat,
                    StatusText, ActionSheet, colors (useColors)
  features/<domain>/ hooks / services / schemas / types / components (animals, farms, devices, auth, dashboard, cities)
  i18n/             locales/<dil>/<namespace>.json + config
  lib/              icons (yalnız parola "gizle" glifi)
  store/            zustand store'ları (auth + SecureStore adaptörü, farm) ve resetSession
```

## Konvansiyonlar (kısa)

- **Tasarım sistemi:** kurallar ve bileşen tablosu [docs/panels/mobile.md](../../docs/panels/mobile.md) → "Tasarım dili". Özet: yalnız açık tema; başlık ve sekme çubuğu native; içerikte ikon yok; her şey gruplu liste (`Section` + `Row`); başlıkta en fazla tek metin aksiyonu, düzenle/sil sayfa içinde, satır işlemleri `ActionSheet`, onay native `Alert`.
- **Yeni ekran:** `ScreenHeader` + tek `ScrollView`/`FlatList` (`useScreenScroll()`); içerik `Section`/`Row`, sayı `Stat`, durum `StatusText`. Sayfa iskeleti/liste/kart/rozet için PanelUI bileşeni (`ScrollHeader`, `Item`, `Frame`, `Kpi`, `Badge`, `Card`, `Menu`) kullanılmaz.
- **PanelUI yalnız kontrol:** `Input`, `Select`, `DatePicker`, `Button`, `BottomSheet`, `Tabs`, `Chip`, `LineChart`; prop'lar `.claude/skills/panelui/components/<slug>.md`'den okunur.
- **Kök:** `src/app/_layout.tsx`'te **tek** `PanelUIProvider` (gesture kökü, overlay portal'ı, toast) ve `PanelUITheme.setTheme('light')`.
- **Stil kuralları:** yalnız semantik token (`bg-card`, `text-muted-foreground`); `dark:` yok; `space-*` yerine `gap-*`. JS'te renk gerekiyorsa `useColors()` (`@/ui`). Metne CSS `uppercase` uygulanmaz (TR "i" → "I").
- **Web önizleme:** `(tabs)/_layout.web.tsx` altta bir sekme çubuğu çizer (tarayıcıda platform çubuğu yok); gerçek görünüm cihazdadır.
- **Overlay'ler** `open` / `onOpenChange` ile kontrol edilir; kapatmak için koşullu unmount edilmez (çıkış animasyonu). Form sheet'lerinde `reset()` açılırken yapılır.
- **Animasyon:** yalnız Reanimated; RN çekirdek `Animated` kullanılmaz.
- **Toast:** `src/api/http.ts` React ağacı dışından PanelUI'ın modül seviyesindeki `toast.show()`'unu çağırır (üstte, açık sheet'in de üstünde görünür). Toast yalnız mutasyonlar içindir; sorgu hataları ekranda `ErrorView`.
- **Uniwind gotcha'ları:** yeni arbitrary değer (`h-[330px]`) ya da `metro.config.js` / `global.css` değişikliğinden sonra dev sunucusu `npx expo start --clear` ile yeniden başlatılır (yoksa sınıf sessizce hiçbir şey üretmez). `global.css`'teki `@source` yolu CSS dosyasına görelidir ve hoisted pakete (`../../../node_modules/panelui-native/src`) işaret eder; yanlışsa PanelUI bileşenleri stilsiz görünür (bkz. skill `setup.md`).
- **i18n:** Kullanıcıya görünen her metin `t('key')` ile gelir; yeni metin 6 dile de eklenir (hardcoded string yok).
- **Auth:** JWT access + refresh; `src/api` HTTP istemcisi 401'de sessiz refresh dener. Token'lar `expo-secure-store`'da; çıkışta `resetSession()` önbelleği de temizler.

Ayrıntı ve bilinen eksikler: [docs/panels/mobile.md](../../docs/panels/mobile.md)
- Kod ve değişken adları İngilizce, yorumlar Türkçe.

Genel proje mimarisi için kök [README](../../README.md) ve API detayları için [apps/api/README](../api/README.md).
