# Partners Modülü — `/partners`, `/admin/partners`, `/v1`

> Kod: `apps/api/src/modules/partners/` · Şema: `partners` ([database-schema.md](../database-schema.md))

Üç ayrı yüzü vardır:
1. **Partner self-servis** (`/partners/*`) — partner kullanıcısının web'deki `/partner/*` alanından kullandığı uçlar.
2. **Admin yönetimi** (`/admin/partners/*`) — partner oluşturma/onay/cihaz atama.
3. **Entegrasyon API'si** (`/v1/*`) — partnerın kendi sunucusundan API key ile tükettiği uçlar.

## 1. Partner self-servis

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| POST | `/partners/login` | Public | Partner girişi → `{ access_token, refresh_token?, partner }` (web: `x-auth-session: partner` ile refresh token httpOnly cookie'de — bkz. [auth.md](auth.md)) |
| GET | `/partners/me` | JWT (partner) | Partner profili + ayarları |
| PUT | `/partners/me/settings` | JWT (partner) | Partner ayarlarını günceller (webhook secret vb.) |
| GET | `/partners/devices` | JWT (partner) | Partnera atanmış cihaz filosu |
| GET | `/partners/devices/:id` | JWT (partner) | Cihaz detayı |
| GET (SSE) | `/partners/devices/:id/telemetry/stream` | JWT (partner) | Cihazın canlı telemetri akışı (`text/event-stream`) |

## 2. Admin yönetimi

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/admin/partners` | Admin | Partner listesi |
| POST | `/admin/partners` | Admin | Partner oluşturur (self-registration yok) |
| GET | `/admin/partners/:id` | Admin | Partner detayı |
| POST | `/admin/partners/:id/approve` | Admin | Partnerı onaylar (aktifleştirir) |
| PUT | `/admin/partners/:id/info` | Admin | İletişim/şirket bilgisi günceller |
| PUT | `/admin/partners/:id` | Admin | Partner kaydını günceller |
| POST | `/admin/partners/:id/apikey` | Admin | API key'i yeniden üretir |
| POST | `/admin/partners/:id/assign-devices` | Admin | Cihazları partnera atar (`assignedToPartnerId`) |

## 3. Entegrasyon API'si (`/v1`, `ApiKeyGuard`)

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/v1/devices` | API Key | Partnerın cihaz filosu |
| GET | `/v1/devices/:id` | API Key | Cihaz detayı |
| GET | `/v1/alarms` | API Key | Partnerın cihazlarına ait alarmlar |

## İş kuralları

- Partner hesabı `users` içindeki `accountType=company` kullanıcı ile eşleşir; tenant kaydı `partners` koleksiyonundadır.
- API key partnera özeldir; regenerate edilince eski key geçersizleşir.
- Webhook secret partner modelinde tutulur; olay bildirimleri için bkz. [webhooks](webhooks.md).
- Partner'a cihaz atama, cihazın bireysel akıştaki `farmId` yolundan bağımsızdır (iki paralel hiyerarşi — bkz. [architecture.md §2](../architecture.md)).

## Güvenlik kuralları

- `POST /partners/login` dakikada 5 istekle sınırlıdır (`/auth/login` ile aynı).
- **Askıya alma**: `PUT /admin/partners/:id` ile durum `active` dışına alındığında partnerin tüm
  refresh token'ları aynı transaction'da revoke edilir; mevcut access token'lar da bir sonraki
  istekte reddedilir (`JwtStrategy` partner durumunu kontrol eder).
- **Webhook URL** (`webhookUrl`, partner ayarları ve admin güncellemesi): production'da yalnızca
  herkese açık `https` adresi kabul edilir — `localhost`, `*.local`, `*.internal`, özel/link-local IP
  ve kimlik bilgisi içeren URL'ler reddedilir (`validation.isWebhookUrl`). Geliştirmede `http` ve
  `localhost` serbesttir (simülatör dinleyicisi). Boş string webhook'u temizler.
- Admin yanıtlarının tümü (liste, detay, onay, güncelleme) API key ve webhook secret'ı **maskeli**
  döner; ham değerler yalnızca oluşturma ve `apikey` yenileme yanıtında bir kez görünür.
- `deviceDefaults` yalnızca bilinen alanlarla saklanır: `protocol`, `targetType`, `targetEndpoint`,
  `updatePolicy`, `firmwareMode`, `intervalSec`, `lora.{gateway,frequency,spreadingFactor}`.
- Admin yazma uçları `admin`/`superadmin` rolü ister (bkz. [README](README.md) — admin alt rolleri).
