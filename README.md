# AnimaIOT

Büyükbaş ve küçükbaş hayvancılık IoT yönetim platformu. NestJS REST API + iki React web arayüzü (çiftçi/partner + admin) + Expo mobil uygulama, MongoDB, MQTT telemetri.

Açık kaynaktır ve [GNU AGPL-3.0](LICENSE) ile lisanslanmıştır. Katkı için [CONTRIBUTING.md](CONTRIBUTING.md), güvenlik açığı bildirimi için [SECURITY.md](SECURITY.md).

## Mimari

```
apps/
  api/    → NestJS backend (REST API, MQTT consumer)
  web/    → Bireysel çiftçi + partner kullanıcı arayüzü (Vite + React + shadcn/ui)
  admin/  → Yönetim paneli (cihaz envanteri, OTA, partnerlar, destek)
  mobile/ → Çiftçi mobil uygulaması (Expo / React Native, SDK 58 — PanelUI + Uniwind)
packages/
  types/  → API sözleşmesi: enum, sabit, istek/yanıt tipleri (@repo/types)
  http/   → HTTP istemcisi + oturum + auth API — web, admin ve mobil ortak (@repo/http)
  ui/     → Paylaşımlı shadcn bileşenleri + uygulama iskeleti (@repo/ui)
  config/ → Ortak tsconfig + ESLint (@repo/config)
```

### 📱 Mobil uygulama

`apps/mobile`, bireysel ve kurumsal çiftçiler için Expo (React Native) uygulamasıdır: Expo SDK 58,
`expo-router`, kendi tasarım sistemi (`src/ui/`) + PanelUI kontrolleri, Uniwind (Tailwind v4).
Monorepo'nun npm workspace'idir — bağımlılıklar kökteki `npm install` ile kurulur; web ile aynı
REST API'yi kullanır, oturum çekirdeği `@repo/http`'ten gelir (gövde modu, token'lar SecureStore'da).
Detay: [apps/mobile/README.md](apps/mobile/README.md), [docs/panels/mobile.md](docs/panels/mobile.md)

### Kullanıcı tipleri

| Tip | Arayüz | Giriş |
|-----|--------|-------|
| Bireysel çiftçi | `apps/web` (`/login`) | `POST /api/auth/login` |
| Partner (kurumsal) | `apps/web` (`/partner/login`) | `POST /api/partners/login` |
| Admin | `apps/admin` (`/login`) | `POST /api/auth/login` (`accountType: admin`) |

### Backend modülleri (özet)

- **auth** — bireysel/admin kayıt, giriş, JWT + refresh token
- **partners** — partner kayıt/giriş, cihaz görüntüleme
- **farms / animals / devices / assignments** — çiftlik operasyonları
- **telemetry** — MQTT consumer
- **firmware / ota / config-profiles** — OTA ve cihaz konfigürasyonu
- **cities** — çoklu ülke şehir/ilçe referans verisi
- **tickets, audit-logs, webhooks, system-settings, …** — admin domain'leri

Detay: [apps/api/README.md](apps/api/README.md)

## Önkoşullar (local)

- Node.js 20+
- MongoDB **replica set** (transaction desteği için zorunlu — bkz. [apps/api/README.md](apps/api/README.md))
- MQTT broker / Mosquitto (localhost:1883)

## Kurulum

```bash
# kökten
npm install

# ortam değişkenleri (app başına)
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

## Çalıştırma

```bash
# Backend (http://localhost:3000/api)
npm run api

# Çiftçi/partner frontend (http://localhost:5173)
npm run web

# Admin panel (http://localhost:5174)
npm run admin

# Mobil (Expo geliştirme sunucusu; .env için bkz. apps/mobile/README.md)
npm run mobile
```

## Kimlik doğrulama (JWT + refresh token)

Login/register yanıtı artık **token çifti** döner:

```json
{
  "access_token": "<JWT, varsayılan 15dk>",
  "refresh_token": "<opaque, varsayılan 30 gün>",
  "user": { ... }
}
```

| Endpoint | Açıklama |
|----------|----------|
| `POST /api/auth/refresh` | Refresh token rotation (`{ refresh_token }`) |
| `POST /api/auth/logout` | Refresh token iptal (JWT gerekli) |

Tarayıcı panelleri (`web`, `admin`) refresh token'ı **httpOnly cookie**'de taşır (`x-auth-session` başlığı), access token'ı yalnızca bellekte tutar; yukarıdaki gövde biçimi mobil ve API istemcileri içindir. Tüm istemciler 401'de sessiz refresh dener; refresh token geçersizse oturumu temizleyip login'e yönlendirir. Ortak davranış `@repo/http`'tedir — bkz. [docs/packages.md](docs/packages.md), [docs/api/auth.md](docs/api/auth.md). Detay: [apps/api/src/modules/auth/README.md](apps/api/src/modules/auth/README.md)

## API yanıt zarfı

Başarılı: `{ success: true, message: string, data: T }`  
Dil: `x-lang: tr | en | az | es | ru | de` header'ı

## Frontend mimarisi (feature-based)

```
apps/web/src/   (ve apps/admin/src/ benzer yapı)
  routes/            → paths + AppRoutes
  core/api/          → session.ts (@repo/http ile oturum kurulumu), http.ts, queryClient.ts
  features/<feature>/
    containers/      → orkestra
    components/      → sunum
    hooks/           → react-query
    services/        → axios çağrıları
    schemas/         → zod
```

### Form dialog konvansiyonu

Dialog/sheet formlarında `form.reset()` **dialog açılırken** çalıştırılır (`useEffect` + `open` dependency). Kapanışta veya mount'ta reset yapılmaz — aksi halde kapanış animasyonu sırasında alanlar sıfırlanır. Örnek: `AnimalFormDialog`, `DeviceFormDialog`, `FarmFormDialog`.

## Dokümantasyon haritası

| App | README |
|-----|--------|
| API | [apps/api/README.md](apps/api/README.md) |
| Web | [apps/web/README.md](apps/web/README.md) |
| Admin | [apps/admin/README.md](apps/admin/README.md) |
| Mobil | [apps/mobile/README.md](apps/mobile/README.md) |
| Claude kuralları | [CLAUDE.md](CLAUDE.md) |
| Mimari (geniş) | [.claude/docs/animalot-mimari.md](.claude/docs/animalot-mimari.md) |

## ESLint

`apps/api` kendi flat config'ine sahiptir. `apps/web`, `apps/admin`, `packages/ui` ve `packages/http` ortak kural setini kullanır (`packages/config/eslint/react.mjs`); `apps/mobile` `eslint-config-expo` kullanır.

## Kök komutlar

```bash
npm run typecheck   # tüm workspace'lerde tip kontrolü
npm run lint        # web, admin, mobil, @repo/ui, @repo/http
npm run test        # API jest + web/admin/@repo/http vitest
npm run test:e2e    # API e2e (bellek içi MongoDB replica set)
npm run build       # tipler + API + web + admin
npm run dev:types   # @repo/types watch (tipleri sık değiştirirken)
```

`npm install` sonrası `@repo/types` otomatik derlenir (`postinstall`).

## Lisans

Copyright (C) 2026 Koray Tuncer

Bu program özgür yazılımdır: Free Software Foundation tarafından yayımlanan GNU Affero Genel Kamu Lisansı'nın
3. sürümü koşulları altında yeniden dağıtabilir ve/veya değiştirebilirsiniz. Program yararlı olması umuduyla,
ancak HİÇBİR GARANTİ olmaksızın dağıtılmaktadır. Ayrıntılar için [LICENSE](LICENSE) dosyasına bakın.

Kısaca: kodu kullanabilir, değiştirebilir ve ticari amaçla çalıştırabilirsiniz. Değiştirilmiş bir sürümü
dağıtır **ya da ağ üzerinden hizmet olarak sunarsanız**, o sürümün kaynak kodunu da AGPL-3.0 ile kullanıcılarınıza
açmanız gerekir.
