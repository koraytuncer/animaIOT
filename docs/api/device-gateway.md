# Device Gateway Modülü — `/device-gateway`

> Kod: `apps/api/src/modules/device-gateway/`

**Gerçek cihaz sözleşmesi.** [ota](ota.md) dışında cihaza özel başka giriş noktası yoktur.
Simülatör de yalnızca bu sözleşmeyi (+ MQTT) konuşur — gerçek firmware geldiğinde API'de değişiklik gerekmez.

Controller seviyesinde `@Public()`; kimlik doğrulama body içindeki `deviceCode + deviceSecret` ile
yapılır (`DeviceAuthService.authenticate`).

## Hız sınırı

Global IP bazlı sınır bu uçlarda atlanır; yerine `DeviceRateLimitGuard` çalışır:

| Anahtar | Sınır | Ortam değişkeni |
|---------|-------|-----------------|
| `deviceCode` | 60 istek/dk | `DEVICE_RATE_LIMIT_PER_MIN` |
| IP | 6000 istek/dk | `DEVICE_RATE_LIMIT_IP_PER_MIN` |

Aynı NAT / reverse proxy arkasındaki tüm filo artık tek kovayı paylaşmaz; tek bir cihaz da kendi
payından fazlasını yazamaz. Aynı guard [ota](ota.md) uçlarında da kullanılır.

> Doğru IP için API'nin `trust proxy` ayarı yapılmış olmalıdır (`main.ts`). Sayaçlar süreç-içi
> bellektedir — bkz. [architecture](../architecture.md#11-tek-instance-varsayımları).

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| POST | `/device-gateway/bootstrap` | Device | İlk açılışta (veya `configHash` uyuşmazlığında) efektif çalışma config'ini döner; cihazın rapor ettiği durumu (`syncReportedState`) senkronlar |
| POST | `/device-gateway/telemetry` | Device | HTTP telemetri ingest → kayıt + `{ ok: true, configHash }` döner |

## `POST /device-gateway/telemetry`

Gövde = telemetri alanları ([telemetry](telemetry.md#payload-ve-doğrulama)) + `deviceSecret`.

- Metrikler fiziksel sensör aralıklarına, `timestamp` kabul penceresine göre doğrulanır; aralık dışı
  payload `400` döner.
- **Idempotent:** aynı cihazdan aynı `timestamp` ile gelen okuma ikinci kez yazılmaz. Yanıt
  `{ ok: true, configHash, duplicate: true }` olur — kayıp yanıt sonrası güvenle yeniden gönderilebilir.

## Config senkron döngüsü

1. Cihaz `bootstrap` ile efektif config'i (`DeviceRuntimeConfigService.getEffectiveConfig`) ve `configHash`'i alır.
2. Her `telemetry` yanıtında güncel `configHash` döner.
3. Cihazın elindeki hash ile uyuşmuyorsa cihaz yeniden `bootstrap` çağırır → yeni config'i uygular.

Bu sayede admin panelden yapılan config değişiklikleri ([devices](devices.md) → `PUT /admin/devices/:id/config`)
cihaza bir sonraki telemetri turunda ulaşır — push altyapısı gerekmez.

## İş kuralları

- Her başarılı çağrı `lastSeenAt` günceller; offline bir cihaz geri geldiğinde `device.online`
  webhook'u tetiklenir ([webhooks](webhooks.md)).
- Telemetri kaydı [telemetry](telemetry.md) akışına girer (alarm değerlendirme + SSE yayını).
- Cihaz sırrı statik bir taşıyıcı (bearer) kimlik bilgisidir: nonce / imza yoktur, tekrar oynatma
  (replay) koruması TLS'e dayanır. Üretimde cihaz trafiği yalnızca HTTPS üzerinden kabul edilmelidir.
