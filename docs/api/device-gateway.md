# Device Gateway Modülü — `/device-gateway`

> Kod: `apps/api/src/modules/device-gateway/`

**Gerçek cihaz sözleşmesi.** [ota](ota.md) dışında cihaza özel başka giriş noktası yoktur.
Simülatör de yalnızca bu sözleşmeyi (+ MQTT) konuşur — gerçek firmware geldiğinde API'de değişiklik gerekmez.

Controller seviyesinde `@Public()` + özel throttle (**600 istek/dk**); kimlik doğrulama
body içindeki `deviceCode + deviceSecret` ile yapılır (`DeviceAuthService.authenticate`).

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| POST | `/device-gateway/bootstrap` | Device | İlk açılışta (veya `configHash` uyuşmazlığında) efektif çalışma config'ini döner; cihazın rapor ettiği durumu (`syncReportedState`) senkronlar |
| POST | `/device-gateway/telemetry` | Device | HTTP telemetri ingest → kayıt + `{ ok: true, configHash }` döner |

## Config senkron döngüsü

1. Cihaz `bootstrap` ile efektif config'i (`DeviceRuntimeConfigService.getEffectiveConfig`) ve `configHash`'i alır.
2. Her `telemetry` yanıtında güncel `configHash` döner.
3. Cihazın elindeki hash ile uyuşmuyorsa cihaz yeniden `bootstrap` çağırır → yeni config'i uygular.

Bu sayede admin panelden yapılan config değişiklikleri ([devices](devices.md) → `PUT /admin/devices/:id/config`)
cihaza bir sonraki telemetri turunda ulaşır — push altyapısı gerekmez.

## İş kuralları

- Her başarılı çağrı `lastSeenAt` günceller; offline bir cihaz geri geldiğinde `device.online`
  webhook'u tetiklenir ([webhooks](webhooks.md)).
- Telemetri kaydı [telemetry](telemetry.md) akışına girer (assignment zenginleştirme + alarm değerlendirme).
