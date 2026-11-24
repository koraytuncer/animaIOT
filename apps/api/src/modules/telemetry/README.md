# Telemetry Modülü

> Kanonik doküman: [docs/api/telemetry.md](../../../../../docs/api/telemetry.md) — bu dosya yalnızca kod haritasıdır.

## Amaç

Cihaz sensör verisini **MQTT ve HTTP** üzerinden alır, doğrular, `telemetries` Time Series
koleksiyonuna yazar; alarm değerlendirmesini tetikler ve SSE abonelerine yayınlar.

Modülün kendi HTTP controller'ı yoktur:

- **MQTT girişi:** `MqttConsumerService` — `telemetry/{deviceCode}`; payload `deviceSecret` taşır ve
  HTTP ile aynı `DeviceAuthService` üzerinden doğrulanır (`MQTT_REQUIRE_DEVICE_AUTH`, varsayılan açık).
- **HTTP girişi:** `POST /api/device-gateway/telemetry` ([device-gateway](../device-gateway/README.md)).

## Bileşenler

| Dosya | Rol |
|-------|-----|
| `mqtt-consumer.service.ts` | Broker bağlantısı (QoS 1, paylaşımlı abonelik, kalıcı oturum), kimlik doğrulama, backpressure |
| `telemetry.service.ts` | Idempotent kayıt (`save`), geçmiş sorguları (downsample), SSE akışı |
| `telemetry-events.service.ts` | Süreç-içi olay yayını (cihaz başına kanal) |
| `telemetry.schema.ts` / `telemetry.constants.ts` | Time Series şeması, doğrulama aralıkları, sınırlar |
| `dto/raw-telemetry.dto.ts` | `RawTelemetryDto` (ortak), `MqttTelemetryDto` (+ `deviceSecret`) |
| `utils/telemetry-range.util.ts` | `parseTelemetryRange`, zaman damgası kabul penceresi |
| `utils/sse-lifecycle.util.ts` | `withSseLifecycle` — heartbeat + azami akış ömrü |

## Veri modeli

**Telemetry** — `deviceId`, `timestamp`, `metrics { batteryLevel, animalActivity, bodyTemperature,
heartRate, bloodOxygenLevel, ruminationActivity, coverOpen, signalStrength? }`,
`deviceInfo { ip, wifiVersion, ssid }`.

Kayıt `animalId` / `farmId` taşımaz; hayvanla eşleme okuma anında atama pencereleriyle yapılır.

## Programatik API (`TelemetryService`)

| Metod | Kullanım |
|-------|----------|
| `save(device, payload)` | Ortak ingest noktası; tekrar edilen okumada `null` döner |
| `queryHistory(filter, from?, to?)` | Doğrulanmış aralık + en fazla 1000 nokta (aşılırsa downsample) |
| `getHistory(animalId, userId, from?, to?)` | Atama pencereleriyle hayvan geçmişi |
| `getLatestByDevice` / `getHistoryByDevice` | Partner cihaz detayı |
| `streamByDevice(deviceId, mapPayload)` | SSE akışı (heartbeat + azami ömür dahil) |

## İş kuralları

- Kimliği doğrulanamayan, topic/payload `deviceCode`'u uyuşmayan veya aralık dışı metrik taşıyan
  mesajlar loglanır ve atlanır.
- Aynı `(deviceId, timestamp)` ikinci kez yazılmaz.
- Cihaz sırrı hiçbir zaman saklanmaz veya loglanmaz.
