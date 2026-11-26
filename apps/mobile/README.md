# AnimaIOT Mobile

Bireysel ve kurumsal **çiftçi** kullanıcıları için Expo (React Native) mobil uygulaması. Web (`apps/web`) ile aynı REST API'yi (`/api`) ve çoklu dil altyapısını paylaşır. Arayüz tamamen **PanelUI** (`panelui-native`) bileşenleriyle kurulur.

## Teknoloji

- **Expo + React Native** — `expo-router` ile dosya tabanlı yönlendirme (`src/app/`)
- **PanelUI** (`panelui-native`) — tüm görsel öğeler (başlık, liste, form, sheet, toast, grafik, boş/yükleme/hata durumları)
- **Uniwind** (Tailwind CSS v4) — `className` stil hattı; tema token'ları PanelUI'ın `panelui-native/theme.css`'inden (`src/global.css`)
- **Sekme çubuğu:** `NativeTabs` (`expo-router/unstable-native-tabs`) — platformun kendi çubuğu
- **React Query** (veri çekme) + **Zustand** (istemci durumu)
- **React Hook Form + Zod** (formlar; PanelUI kontrolleri `Controller` ile bağlanır)
- **i18n** (`react-i18next`) — 6 dil: `tr, en, de, az, es, ru` (`src/i18n/locales/`)
- İkon: PanelUI'ın ikon seti; olmayan alan ikonları PanelUI'ın `icon()` fabrikası + Hugeicons ile `src/lib/icons.tsx`'te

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
  components/       PanelUI kompozisyonları: Page (ScrollHeader iskeleti), StateViews (Loading/Error/Empty/ListSkeleton),
                    ConfirmDialog (useConfirm), InfoRow (Frame.Row), PasswordInput
  features/<domain>/ hooks / services / schemas / types / components (animals, farms, devices, auth, dashboard, cities)
  i18n/             locales/<dil>/<namespace>.json + config
  lib/              icons (PanelUI icon() ile alan ikonları)
  store/            zustand store'ları (auth + SecureStore adaptörü, farm) ve resetSession
```

## Konvansiyonlar (kısa)

- **Her şey PanelUI:** Özel tasarım katmanı yok — elle stillenmiş `View` ile bileşen taklidi, kendi renk/radius/tipografi sistemi yazılmaz. Yeni bir öğe gerekiyorsa önce PanelUI'da karşılığı aranır (`.claude/skills/panelui/components.md`), prop'lar `components/<slug>.md`'den okunur. PanelUI agent skill'i: `.claude/skills/panelui/` (`SKILL.md`, `rules/`, `recipes.md`).
- **Hangi iş için hangi bileşen:** ekran başlığı `Page` (= `ScrollHeader`); liste satırı `Item` (`variant="outline"`); bilgi/ayar grubu `Frame` + `Frame.Panel` + `Frame.Row` (`InfoRow`); sayı karosu `Kpi`; durum `Badge`; boş/hata `EmptyState` (`EmptyView` / `ErrorView` + tekrar dene `Button`); yükleme `Skeleton` / `Spinner`; sheet `BottomSheet` (`Header` / `Body` / `Footer`); satır aksiyonları `Menu` (satır `Menu.Trigger`); onay `Dialog` (`useConfirm`); seçim `Select` (uzun listede `searchable`); tarih `DatePicker`; metin `Input` (`label` / `errorMessage` / `avoidKeyboard`), parola `PasswordInput`; grafik `LineChart`; aralık seçimi `Tabs`; filtre `Chip`; adım göstergesi `Steps`; bildirim `toast`.
- **Kök:** `src/app/_layout.tsx`'te **tek** `PanelUIProvider` (gesture kökü, temalı arka plan, overlay portal'ı, toast görünümü). Navigasyon teması `useCSSVariable` ile canlı token'lardan kurulur; `StatusBar` `useThemeMode().mode`'dan. Varsayılan tema PanelUI "Panel" ailesi (sistemin açık/koyu tercihini izler), varsayılan font PanelUI'ınki.
- **Sekmeler:** `NativeTabs` — renkler `useCSSVariable` ile değer olarak verilir (native çubuğa className ulaşmaz); ikonlar iOS'ta SF Symbols, Android'de Material adıyla.
- **Stil kuralları:** yalnız semantik token (`bg-card`, `text-muted-foreground`); `dark:` yok; `space-*` yerine `gap-*`; `className` yalnız yerleşim için (renk/radius/tipografi bileşenin varyantından); koşullu sınıf `cn()` (PanelUI'dan). JS'te renk gerekiyorsa (ikon `color`, `RefreshControl`, SVG) `useCSSVariable` (`uniwind`). Metne CSS `uppercase` uygulanmaz (TR "i" → "I").
- **Overlay'ler** `open` / `onOpenChange` ile kontrol edilir; kapatmak için koşullu unmount edilmez (çıkış animasyonu). Form sheet'lerinde `reset()` açılırken yapılır.
- **Animasyon:** yalnız Reanimated; RN çekirdek `Animated` kullanılmaz.
- **Toast:** `src/api/http.ts` React ağacı dışından PanelUI'ın modül seviyesindeki `toast.show()`'unu çağırır (üstte, açık sheet'in de üstünde görünür). Toast yalnız mutasyonlar içindir; sorgu hataları ekranda `ErrorView`.
- **Uniwind gotcha'ları:** yeni arbitrary değer (`h-[330px]`) ya da `metro.config.js` / `global.css` değişikliğinden sonra dev sunucusu `npx expo start --clear` ile yeniden başlatılır (yoksa sınıf sessizce hiçbir şey üretmez). `global.css`'teki `@source` yolu CSS dosyasına görelidir ve hoisted pakete (`../../../node_modules/panelui-native/src`) işaret eder; yanlışsa PanelUI bileşenleri stilsiz görünür (bkz. skill `setup.md`).
- **i18n:** Kullanıcıya görünen her metin `t('key')` ile gelir; yeni metin 6 dile de eklenir (hardcoded string yok).
- **Auth:** JWT access + refresh; `src/api` HTTP istemcisi 401'de sessiz refresh dener. Token'lar `expo-secure-store`'da; çıkışta `resetSession()` önbelleği de temizler.

Ayrıntı ve bilinen eksikler: [docs/panels/mobile.md](../../docs/panels/mobile.md)
- Kod ve değişken adları İngilizce, yorumlar Türkçe.

Genel proje mimarisi için kök [README](../../README.md) ve API detayları için [apps/api/README](../api/README.md).
