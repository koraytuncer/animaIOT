# AnimaIOT

[English](README.md) · **Türkçe**

[![CI](https://github.com/koraytuncer/animaIOT/actions/workflows/ci.yml/badge.svg)](https://github.com/koraytuncer/animaIOT/actions/workflows/ci.yml)
[![Lisans: AGPL-3.0](https://img.shields.io/badge/lisans-AGPL--3.0-blue.svg)](LICENSE)

Büyükbaş ve küçükbaş hayvancılık için açık kaynak IoT izleme platformu. Tasma cihazları vücut sıcaklığı, nabız,
aktivite, geviş ve batarya verisini gönderir; AnimaIOT bu veriyi toplar, alarm üretir, çiftçi / partner / yönetim
panellerine canlı yansıtır ve partner sistemlerine webhook ile iletir.

NestJS REST API · iki React web paneli · Expo mobil uygulama · MongoDB · MQTT · cihaz simülatörü.

**Dokümanlar** ([Türkçe](https://koraytuncer.github.io/animaIOT/?lang=tr) · [English](https://koraytuncer.github.io/animaIOT/?lang=en)): [Ürün tanıtımı](https://koraytuncer.github.io/animaIOT/tanitim.html) ·
[Kullanım kılavuzu](https://koraytuncer.github.io/animaIOT/kullanim-kilavuzu.html) ·
[Teknik dokümantasyon](https://koraytuncer.github.io/animaIOT/teknik-dokumantasyon.html)

## Ekran görüntüleri

| Çiftçi paneli — ana sayfa | Hayvan detayı — canlı ölçüm ve sağlık grafiği |
|---|---|
| ![Çiftçi paneli ana sayfası](docs/images/screens/web-dashboard.jpg) | ![Hayvan detayı](docs/images/screens/web-animal-detail.jpg) |
| **Yönetim paneli — cihaz filosu** | **Yönetim paneli — OTA dağıtımı** |
| ![Yönetim paneli cihaz listesi](docs/images/screens/admin-devices.jpg) | ![OTA dağıtım detayı](docs/images/screens/admin-ota-detail.jpg) |

Tüm ekranlar menü menü [kullanım kılavuzunda](https://koraytuncer.github.io/animaIOT/kullanim-kilavuzu.html).

## Özellikler

- **Telemetri alımı** — HTTP ve MQTT; cihaz başına sır ile kimlik doğrulama, tekrar teslime karşı idempotent kayıt
- **Alarm motoru** — sistem ve partner düzeyinde eşik kuralları; yüksek/düşük vücut sıcaklığı ve nabız, düşük pil, kapak açık
- **Canlı paneller** — SSE ile anlık ölçüm; çiftçi, partner ve yönetim arayüzleri
- **OTA** — kademeli dağıtım, hata eşiğinde otomatik durdurma ve geri dönüş
- **Cihaz konfigürasyonu** — profiller, gönderim aralığı ve protokol uzaktan yönetilir
- **Partner entegrasyonu** — HMAC imzalı webhook'lar, kalıcı yeniden deneme, API anahtarıyla erişim
- **Çok dilli** — web ve mobil 6 dil (tr, en, az, es, ru, de)
- **Cihazsız geliştirme** — gerçek cihaz sözleşmesini konuşan simülatör filosu

## Hızlı başlangıç

Önkoşullar: **Node.js 20+** ve **Docker** (MongoDB + MQTT broker için).

```bash
# 1. Altyapı: MongoDB (replica set) + Mosquitto
docker compose up -d

# 2. Bağımlılıklar (kökten — tüm workspace'ler)
npm install

# 3. Ortam değişkenleri (geliştirme varsayılanları hazırdır)
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
cp apps/admin/.env.example apps/admin/.env
cp apps/simulator/.env.example apps/simulator/.env

# 4. Şema + demo verisi (hayvan türleri, şehirler, demo admin/partner hesapları)
npm run migrate

# 5. Çalıştır — her biri ayrı terminalde
npm run api      # http://localhost:3000/api
npm run web      # http://localhost:5173  (çiftçi / partner)
npm run admin    # http://localhost:5174  (yönetim)
```

**Demo hesaplar** (yalnızca geliştirme; production'da oluşturulmaz):

| Panel | Adres | E-posta | Parola |
|-------|-------|---------|--------|
| Yönetim | http://localhost:5174 | `admin@animaiot.com` | `admin123` |
| Partner | http://localhost:5173/partner/login | `partner@demo.com` | `partner123` |
| Bireysel çiftçi | http://localhost:5173/register | kendiniz kaydolun | — |

### Cihazınız yok mu? Simülatörle veri akıtın

[`apps/simulator`](apps/simulator/README.md), gerçek tasma cihazıyla aynı sözleşmeyi (HTTP + MQTT) konuşan sanal cihaz filosudur:

```bash
npm run sim -- provision --count 5     # admin hesabıyla 5 sanal cihaz üretir
npm run sim -- run --scenario normal   # telemetri göndermeye başlar
```

Cihazları yönetim panelinde görür, bir çiftliğe/hayvana atayıp canlı telemetriyi web panelinde izlersiniz. Senaryolar (`fever`, `low-battery`, `ota-fail`…) alarm ve OTA akışlarını tetikler. Yönetim panelindeki **Cihaz Simülatörü** sayfası için ayrıca `npm run sim:serve` çalıştırın.

#### İlk okuma: kurulumun çalıştığını nasıl anlarsınız

Okumayı en hızlı görebileceğiniz yer partner panelidir, çünkü partnere atanan cihazlar orada doğrudan listelenir:

1. Cihazları demo partner için üretin. Ya `npm run sim:serve` çalıştırıp yönetim panelinde **Cihaz Simülatörü** sayfasında partner olarak **Demo Hayvancılık A.Ş.**'yi seçerek birkaç cihaz üretin ve başlatın; ya da CLI'ı, yönetim panelindeki partner detay adresinden (`/partners/<id>`) aldığınız partner ID'siyle kullanın:
   ```bash
   npm run sim -- provision --count 3 --partner <partnerId>
   npm run sim -- run --scenario normal
   ```
2. Simülatör terminalinde her cihaz için önce `Bootstrap başarılı`, ardından `Telemetri yayını başarılı` satırlarını görmelisiniz. İlk paket bootstrap'ten hemen sonra gönderilir; raporlama aralığının dolmasını beklemeniz gerekmez.
3. http://localhost:5173/partner/login adresinden `partner@demo.com` ile girin ve **Cihazlar** listesinden bir cihaz açın (kodu `HYO-` ile başlar). Telemetri kartları değerlerle dolar, yeni okumalar SSE ile canlı gelir.

Bir okuma şuna benzer. MQTT'de `telemetry/{deviceCode}` topic'ine, HTTP'de `POST /api/device-gateway/telemetry` adresine gider:

```json
{
  "deviceCode": "HYO-A26-0001",
  "deviceSecret": "<apps/simulator/devices.json'daki sır>",
  "timestamp": "2026-12-22T09:30:00.000Z",
  "batteryLevel": 99.9,
  "bodyTemperature": 38.5,
  "heartRate": 71,
  "bloodOxygenLevel": 97,
  "animalActivity": 46,
  "ruminationActivity": 55,
  "coverOpen": false,
  "signalStrength": -72,
  "deviceIp": "192.168.1.150",
  "wifiVersion": "1.2.3",
  "ssid": "Farm_SSID_Secure"
}
```

Alarm görmek için bir cihazı ateş senaryosuna alın: `npm run sim -- scenario <deviceCode> fever` (vücut ısısı birkaç okumada 40.6 °C'ye çıkar).

**Okuma gelmiyorsa:** `Bootstrap hatası` simülatörün API'ye ulaşamadığını gösterir; `apps/simulator/.env` içindeki `API_URL`'i kontrol edin. `Telemetri gönderim hatası` MQTT broker'a ulaşılamadığını gösterir; `docker compose up -d`'nin çalıştığını kontrol edin. Cihaz partner panelinde hiç listelenmiyorsa partner seçilmeden üretilmiştir.

### Mobil

```bash
npm run mobile   # Expo geliştirme sunucusu — .env için bkz. apps/mobile/README.md
```

### Sorun giderme

- **Port dolu (27017 / 1883):** Host'ta çalışan bir MongoDB veya Mosquitto servisi varsa durdurun ya da `docker-compose.yml`'daki port eşlemesini değiştirip `MONGO_URI` / `MQTT_URL`'i ona göre güncelleyin.
- **Transaction hatası:** MongoDB replica set modunda değil demektir. Docker kullanmıyorsanız bkz. [apps/api/README.md](apps/api/README.md#replica-set-transaction-desteği-için-zorunlu).
- **Sıfırdan başlamak:** `docker compose down -v` veritabanını siler; ardından tekrar `npm run migrate`.

## Dokümantasyon

| Doküman | İçerik |
|---------|--------|
| [Ürün tanıtımı](https://koraytuncer.github.io/animaIOT/tanitim.html) | Ne yaptığı, kimler için, nasıl çalışır, yol haritası |
| [Kullanım kılavuzu](https://koraytuncer.github.io/animaIOT/kullanim-kilavuzu.html) | Çiftçi, partner ve yönetim panelleri — ekran görüntüleriyle |
| [Teknik dokümantasyon](https://koraytuncer.github.io/animaIOT/teknik-dokumantasyon.html) | Mimari, veri modeli, IoT akışı, kurulum, deploy, bilinen eksikler |
| [docs/](docs/README.md) | Mimari, veritabanı şeması, modül başına API referansı, panel dokümanları |
| [CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md) | Katkı rehberi · güvenlik açığı bildirimi |

HTML dokümanların kaynağı `docs/` klasörüdür; GitHub Pages ile yayınlanır.

## Mimari

```
apps/
  api/       → NestJS backend (REST API, SSE, MQTT consumer)
  web/       → Bireysel çiftçi + partner kullanıcı arayüzü (Vite + React + shadcn/ui)
  admin/     → Yönetim paneli (cihaz envanteri, OTA, partnerlar, destek)
  mobile/    → Çiftçi mobil uygulaması (Expo / React Native, SDK 58 — PanelUI + Uniwind)
  simulator/ → Sanal cihaz filosu (CLI + yerel kontrol sunucusu)
packages/
  types/     → API sözleşmesi: enum, sabit, istek/yanıt tipleri (@repo/types)
  http/      → HTTP istemcisi + oturum + auth API — web, admin ve mobil ortak (@repo/http)
  ui/        → Paylaşımlı shadcn bileşenleri + uygulama iskeleti (@repo/ui)
  config/    → Ortak tsconfig + ESLint (@repo/config)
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

## Kimlik doğrulama (JWT + refresh token)

Login/register yanıtı **token çifti** döner:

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

## Uygulama README'leri

| App | README |
|-----|--------|
| API | [apps/api/README.md](apps/api/README.md) |
| Web | [apps/web/README.md](apps/web/README.md) |
| Admin | [apps/admin/README.md](apps/admin/README.md) |
| Mobil | [apps/mobile/README.md](apps/mobile/README.md) |
| Simülatör | [apps/simulator/README.md](apps/simulator/README.md) |
| AI asistan kuralları | [CLAUDE.md](CLAUDE.md) |

## ESLint

`apps/api` kendi flat config'ine sahiptir. `apps/web`, `apps/admin`, `packages/ui` ve `packages/http` ortak kural setini kullanır (`packages/config/eslint/react.mjs`); `apps/mobile` `eslint-config-expo` kullanır.

## Kök komutlar

```bash
npm run typecheck   # tüm workspace'lerde tip kontrolü
npm run lint        # web, admin, mobil, @repo/ui, @repo/http
npm run test        # API jest + web/admin/@repo/http vitest
npm run test:e2e    # API e2e (bellek içi MongoDB replica set)
npm run build       # tipler + API + web + admin
npm run migrate     # API migration'ları + demo verisi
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
