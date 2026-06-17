# AnimalOT

Büyükbaş hayvancılık (livestock) IoT yönetim platformu. NestJS REST API + Vite/React (shadcn/ui) arayüz, MongoDB veritabanı, MQTT ile cihaz telemetrisi.

## Mimari

```
apps/
  api/   → NestJS backend (REST API, MQTT consumer)
  web/   → Vite + React + shadcn/ui frontend
packages/
  types/ → paylaşılan tipler (ileride)
```

### Modüller
- **auth** — kayıt/giriş (JWT)
- **farms** — çiftlik CRUD (kullanıcıya bağlı, N çiftlik)
- **animals** — hayvan CRUD (status: active/sick/sold/dead)
- **devices** — cihaz CRUD
- **assignments** — hayvan-cihaz ilişkisi (geçmiş korunur, compound index)
- **telemetry** — MQTT consumer + son/geçmiş veri sorgu
- **ota** — firmware güncelleme kontrolü

## Önkoşullar (local, Docker yok)

- Node.js 20+
- MongoDB (localhost:27017)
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

# Frontend (http://localhost:5173, /api proxy → 3000)
npm run web
```

## API Endpoint'leri

| Method | Path | Açıklama |
|--------|------|----------|
| POST | `/api/auth/register` | Kayıt |
| POST | `/api/auth/login` | Giriş |
| GET/POST/PUT/DELETE | `/api/farms` | Çiftlik CRUD |
| GET/POST/PUT/DELETE | `/api/animals` | Hayvan CRUD (`?farmId=`) |
| GET/POST/PUT/DELETE | `/api/devices` | Cihaz CRUD |
| GET/POST | `/api/assignments` | Atama (`?animalId=`) |
| PUT | `/api/assignments/:id/end` | Atamayı kapat |
| GET | `/api/telemetry/latest/:animalId` | Son ölçüm |
| GET | `/api/telemetry/history/:animalId` | Geçmiş (`?from=&to=`) |
| GET | `/api/ota/check` | Firmware kontrolü (`?deviceCode=&version=`) |
| POST | `/api/ota/release` | Firmware yayını |

## MQTT

Cihazlar telemetriyi `telemetry/{deviceCode}` topic'ine JSON olarak yayınlar:

```json
{
  "batteryLevel": 59, "animalActivity": 45, "bodyTemperature": 38.2,
  "heartRate": 71, "bloodOxygenLevel": 96.3, "ruminationActivity": 77,
  "coverOpen": true, "deviceCode": "ESP8266-001",
  "deviceIp": "192.168.1.135", "wifiVersion": "802.11n",
  "ssid": "FARM-WIFI", "timestamp": "2026-06-08T17:14:30.868Z"
}
```

Consumer `deviceCode → deviceId` çevirir, veriyi `metrics` + `deviceInfo` olarak ayırıp MongoDB'ye yazar.

## Frontend Mimarisi (Feature-Based + DDD)

```
apps/web/src/
  routes/            → paths.ts (route sabitleri) + AppRoutes.tsx
  core/
    api/             → http.ts (merkezi axios), queryClient.ts
    layouts/         → AuthLayout, MainLayout
    types/           → api.types.ts (standart response zarfı)
  components/
    ui/              → shadcn/ui (CLI ile, elle düzenlenmez)
    common/          → PageHeader, ProtectedRoute, DataTable, confirm/
  features/<feature>/
    containers/      → orkestra (hooks + components birleşir; route hedefi)
    components/      → sunum (form, kolon tanımı, badge...)
    hooks/           → react-query (useQuery/useMutation) + zustand
    services/        → yalnızca axios çağrıları (http üzerinden)
    schemas/         → zod şemaları (form doğrulama + tip kaynağı)
    types/           → feature tipleri
```

### Konvansiyonlar
- **Veri**: `@tanstack/react-query` — query/mutation hooks `hooks/` içinde, mutation sonrası `invalidateQueries`.
- **State**: `zustand` — auth (`features/auth/store`) ve confirm dialog (`components/common/confirm`).
- **Formlar**: `react-hook-form` + `zod` (`@hookform/resolvers`), şemalar `schemas/` içinde.
- **Tablolar**: `@tanstack/react-table` — generic `DataTable` + feature başına kolon tanımı.
- **API çağrıları sadece `services/` içinde.** Container'lar hook'ları çağırır; sayfa içinde fetch yok.
- **Standart response**: backend `{ success, message, data }` döner. `http` interceptor zarfı açar (`response.data` = iç payload, `data.data` yok).
- **Merkezi toast**: hiçbir sayfada string toast yok. Mutasyon başarı mesajı ve tüm hata mesajları API'den gelir, `http` interceptor gösterir.
- **Onay**: native `confirm()` yok — promise tabanlı `confirm({ title, ... })` + shadcn `AlertDialog`.

### Component ekleme

```bash
cd apps/web
npx shadcn@latest add <component>
```

## ESLint

Her app kendi flat config'ine sahiptir: `apps/api/eslint.config.mjs`, `apps/web/eslint.config.mjs`.
"# animaIOT" 
