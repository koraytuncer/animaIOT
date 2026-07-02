# Device Gateway Modülü

## Amaç

Bu modül **cihaz sözleşmesinin** (device contract) ana giriş noktasıdır: bootstrap (config alma) ve HTTP telemetri gönderimi. `ota` modülü ile birlikte, gerçek bir cihazın (veya simülatörün) API ile konuştuğu **tek** yer burasıdır. Admin panelinden yönetim dışında, cihaz kimliğiyle (deviceCode + deviceSecret) yapılan tüm istekler bu iki modülden geçer.

## Kimlik Doğrulama

Header yok, API key yok — cihaz `deviceCode` + `deviceSecret` çiftini body'de gönderir. `deviceSecret` admin panelinde cihaz oluşturulurken üretilir (`ds_<48 hex>`), sabit-zamanlı karşılaştırmayla doğrulanır (`devices/utils/device-secret.util.ts`). Başarısız kimlik doğrulama burada (OTA'nın aksine) **401** döner — bootstrap/telemetri "sessiz false" değil, açık hata bekler.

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
  "updatePolicy": "disabled|manual|ota|force_ota",
  "updateChannel": "stable|beta|dev",
  "configHash": "16 hex karakter"
}
```

`configSource==='profile'` ise değerler bağlı `ConfigProfile`'dan gelir (canlı bağ — profil admin'de değişince cihaz bir sonraki bootstrap/OTA check'te farkı görür). Yan etki: `lastSeenAt`, `status='online'` güncellenir; gönderilen `hardwareType`/`bootloaderVersion`/`firmwareVersion` cihaz dokümanına yazılır.

### `POST /api/device-gateway/telemetry`

Body = `RawTelemetryDto` (bkz. `telemetry/dto/raw-telemetry.dto.ts`) + `deviceSecret`. `MQTT` yolunun aksine (`telemetry/{deviceCode}` topic'i, secret kontrolü yok) bu uç nokta kimlik doğrular. Yanıt: `{ ok: true, configHash }` — cihaz her göndermede config değişip değişmediğini ucuza öğrenir.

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
