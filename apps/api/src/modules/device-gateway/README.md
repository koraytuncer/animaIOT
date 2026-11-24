# Device Gateway Modülü

> Kanonik doküman: [docs/api/device-gateway.md](../../../../../docs/api/device-gateway.md)

## Amaç

Bu modül **cihaz sözleşmesinin** (device contract) ana giriş noktasıdır: bootstrap (config alma) ve HTTP telemetri gönderimi. `ota` modülü ile birlikte, gerçek bir cihazın (veya simülatörün) API ile konuştuğu **tek** yer burasıdır. Admin panelinden yönetim dışında, cihaz kimliğiyle (deviceCode + deviceSecret) yapılan tüm istekler bu iki modülden geçer.

## Kimlik Doğrulama

API key yok — cihaz `deviceCode` + `deviceSecret` çiftini body'de gönderir (OTA firmware indirmede `x-device-code` / `x-device-secret` başlıkları kullanılır; sır asla URL'de taşınmaz). `deviceSecret` admin panelinde cihaz oluşturulurken üretilir (`ds_<48 hex>`), SHA-256 özeti olarak saklanır ve sabit-zamanlı karşılaştırmayla doğrulanır (`common/utils/device-secret.util.ts`). Başarısız kimlik doğrulama burada (OTA'nın aksine) **401** döner — bootstrap/telemetri "sessiz false" değil, açık hata bekler.

## Endpoint'ler

| Method | Path | Açıklama |
|--------|------|----------|
| `POST` | `/api/device-gateway/bootstrap` | İlk açılış / configHash uyuşmazlığında efektif config'i çeker |
| `POST` | `/api/device-gateway/telemetry` | HTTP üzerinden telemetri gönderimi (MQTT alternatifi) |

### `POST /api/device-gateway/bootstrap`

```json
{
  "deviceCode": "string",
  "deviceSecret": "string",
  "firmwareVersion": "string?",
  "hardwareType": "string?",
  "bootloaderVersion": "string?"
}
```

Yanıt (`data`):

```json
{
  "deviceCode": "string",
  "protocol": "http|https|mqtt|lora",
  "targetType": "http|mqtt",
  "targetEndpoint": "string?",
  "intervalSec": 3600,
  "mqtt": { "host": "...", "port": 1883, "topic": "...", "username": "...", "password": "...", "qos": 0 },
  "lora": { "...": "..." },
  "updatePolicy": "disabled|manual|ota",
  "updateChannel": "stable|beta|dev",
  "configHash": "16 hex karakter"
}
```

`configSource==='profile'` ise değerler bağlı `ConfigProfile`'dan gelir (canlı bağ — profil admin'de değişince cihaz bir sonraki bootstrap/OTA check'te farkı görür). Yan etki: `lastSeenAt`, `status='online'` güncellenir; gönderilen `hardwareType`/`bootloaderVersion`/`firmwareVersion` cihaz dokümanına yazılır.

### `POST /api/device-gateway/telemetry`

Body = `RawTelemetryDto` (bkz. `telemetry/dto/raw-telemetry.dto.ts`) + `deviceSecret`. MQTT yolu (`telemetry/{deviceCode}`) da aynı sırrı payload içinde taşır ve aynı `DeviceAuthService` ile doğrulanır. Yanıt: `{ ok: true, configHash }` — cihaz her göndermede config değişip değişmediğini ucuza öğrenir.

- Metrikler fiziksel aralıklara, `timestamp` kabul penceresine (şimdi − 30 gün … + 5 dk) göre doğrulanır.
- Idempotent: aynı `timestamp` tekrar gönderilirse ikinci kez yazılmaz, yanıt `duplicate: true` taşır.

## Hız Sınırı

`DeviceRateLimitGuard` (`guards/device-rate-limit.guard.ts`): `deviceCode` başına `DEVICE_RATE_LIMIT_PER_MIN` (60/dk) + IP başına `DEVICE_RATE_LIMIT_IP_PER_MIN` (6000/dk). Global IP bazlı throttle bu controller'da `@SkipThrottle()` ile atlanır. Aynı guard OTA controller'ında da kullanılır.

## Config Senkronizasyonu

Ayrı bir "config poll" döngüsü yerine: her `bootstrap`, `telemetry` ve `POST /ota/check` yanıtı `configHash` taşır. Cihaz kendi sakladığı hash ile karşılaştırır; farklıysa `bootstrap`'ı tekrar çağırıp yeni config'i alır. Hash hesaplama `DeviceRuntimeConfigService` içinde tek yerde yapılır (`devices/services/device-runtime-config.service.ts`) — OTA modülü de aynı servisi kullanır, iki farklı hesaplama yoktur.

## İlişkili Modüller

| Modül | İlişki |
|-------|--------|
| [Devices](../devices/README.md) | `DeviceAuthService` (kimlik doğrulama), `DeviceRuntimeConfigService` (efektif config + hash) |
| [Telemetry](../telemetry/README.md) | `TelemetryService.save` — MQTT ile ortak kalıcı kayıt noktası |
| [OTA](../ota/README.md) | Firmware güncelleme döngüsü — ayrı modül, aynı kimlik doğrulama deseni |
| ConfigProfile | Bootstrap yanıtındaki runtime alanların kaynağı (`configSource==='profile'` iken) |

## Gerçek Cihaz Garantisi

Bu modülde simülatöre özel hiçbir davranış yoktur. `apps/simulator` sadece bu iki uç noktayı ve `/api/ota/*`'yi konuşur — gerçek firmware geldiğinde simülatör kaldırılıp aynı sözleşmeyi konuşan gerçek cihazlar bağlanabilir, API tarafında hiçbir değişiklik gerekmez.
