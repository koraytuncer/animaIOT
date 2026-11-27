# Telemetry Modülü — MQTT + SSE altyapısı

> Kod: `apps/api/src/modules/telemetry/` · Şema: `telemetries` — **Time Series**, 2 yıl retention ([database-schema.md](../database-schema.md))

Cihaz sensör verisinin toplandığı ve dağıtıldığı modül. **Kendi HTTP controller'ı yoktur** —
veri girişi iki yoldan gelir, çıkışı diğer modüllerin uçlarından yapılır.

## Giriş yolları

| Yol | Bileşen | Doğrulama |
|-----|---------|-----------|
| MQTT | `MqttConsumerService` — `telemetry/{deviceCode}` | Payload içindeki `deviceSecret` (`DeviceAuthService`) + topic/payload `deviceCode` eşleşmesi |
| HTTP | `POST /device-gateway/telemetry` ([device-gateway](device-gateway.md)) | Gövdede `deviceCode` + `deviceSecret` |

İki yol da aynı `DeviceAuthService` ve aynı `TelemetryService.save` üzerinden geçer.

## MQTT sözleşmesi

- **Topic:** `telemetry/{deviceCode}` · **QoS:** 1 önerilir (API idempotenttir).
- **Payload:** aşağıdaki telemetri alanları + **`deviceCode`** + **`deviceSecret`**.
- Reddedilen mesajlar (loglanır, kaydedilmez): geçersiz JSON / payload, topic ile payload
  `deviceCode` uyuşmazlığı, eksik veya yanlış `deviceSecret`.
- `MQTT_REQUIRE_DEVICE_AUTH=false` sır kontrolünü kapatır — **yalnızca** broker cihaz-başı kimlik +
  topic ACL (`telemetry/%u`) zorunlu tutuyorsa kullanılmalıdır. Aksi halde broker'a yayın yapabilen
  herkes herhangi bir cihaz adına veri yazabilir.
- Broker bağlantısı TLS'siz ise sır ağda açık taşınır; üretimde `MQTT_TLS=true` kullanın.

### Tüketici davranışı

| Konu | Davranış |
|------|----------|
| Abonelik | `$share/<MQTT_SHARED_GROUP>/telemetry/+` (paylaşımlı) — her mesaj yalnızca **bir** API instance'ına gider |
| Oturum | Kalıcı (`clean: false`) + sabit `MQTT_CLIENT_ID`; yeniden başlatma sırasında gelen QoS 1 mesajlar broker'da bekler |
| Eşzamanlılık | En fazla `MQTT_MAX_IN_FLIGHT` mesaj aynı anda işlenir; eşik dolunca ack geciktirilir (backpressure) |
| Kapanış | `onModuleDestroy` bağlantıyı düzgün kapatır |
| Online olayı | HTTP ile aynı yol (`syncReportedState`) → offline→online geçişinde `device.online` webhook'u |

`MQTT_SHARED_GROUP` boş bırakılırsa düz `telemetry/+` aboneliği kullanılır (broker `$share`
desteklemiyorsa; **tek instance** dışında kullanmayın).

## Payload ve doğrulama

| Alan | Tip | Kabul aralığı |
|------|-----|---------------|
| `batteryLevel` | number | 0 – 100 |
| `bodyTemperature` | number | −40 – 85 |
| `heartRate` | number | 0 – 400 |
| `bloodOxygenLevel` | number | 0 – 100 |
| `animalActivity`, `ruminationActivity` | number | 0 – 100 000 |
| `signalStrength?` | number (dBm) | −200 – 0 |
| `coverOpen` | boolean | — |
| `deviceCode`, `deviceIp`, `wifiVersion`, `ssid` | string | en fazla 64 karakter |
| `timestamp` | ISO 8601 | şimdi − 30 gün … şimdi + 5 dk |

- Aralık dışı metrik (ör. `bodyTemperature: 9999`) **reddedilir** — sahte alarm/webhook üretmez.
- İleri tarihli `timestamp` (saati bozuk cihaz) reddedilir; aksi halde kalıcı "en son okuma" olurdu.
- **Idempotent kayıt:** aynı `(deviceId, timestamp)` ikinci kez yazılmaz (HTTP retry, MQTT QoS 1
  yeniden teslim). Time Series unique index desteklemediği için kontrol uygulama tarafındadır:
  süreç-içi önbellek + `{deviceId, timestamp}` index'i üzerinden tek okuma. Tekrar edilen okuma
  alarm/SSE tetiklemez.

## Akış

```
Cihaz → MQTT/HTTP → kimlik doğrulama (DeviceAuthService)
  → payload doğrulama (aralık + zaman penceresi)
  → TelemetryService.save(device, payload)
      → tekrar kontrolü (deviceId + timestamp)
      → telemetries (Time Series) insert          — kayıt yalnızca deviceId taşır
      → AlarmEvaluationService.evaluate (asenkron, cihaz başına sıralı — bkz. alarms.md)
      → TelemetryEventsService.publish → SSE abonelerine push
```

Kayıt `animalId` / `farmId` **taşımaz**; hayvan geçmişi okuma anında atama pencereleri
(`assignments.startDate … endDate`) ile eşlenir. Böylece cihaz başka hayvana geçtiğinde veriler karışmaz.

## Çıkış yolları (okuma)

| Tüketici | Uç |
|----------|-----|
| Bireysel panel | `GET /animals/:id/history`, SSE `GET /animals/:id/telemetry/stream` |
| Partner paneli | SSE `GET /partners/devices/:id/telemetry/stream` |
| Dashboard | `GET /dashboard/summary` (son telemetri özetleri) |

### Geçmiş sorguları

`TelemetryService.queryHistory` / `getHistory`:

- `from` / `to` doğrulanır (geçersiz tarih veya `from > to` → `400 common.invalidDateRange`).
- Aralık en fazla 366 gündür; aşılırsa `from` ileri çekilir (en yeni veri korunur). `from` yoksa son 7 gün.
- En fazla 1000 nokta döner. Sınır aşılırsa aralık eşit zaman dilimlerine bölünüp ortalaması alınır
  (`$dateTrunc` ile **downsample**) — "en eski N nokta" dönüp güncel verinin kaybolması engellenir.

### SSE

- Yetki bağlantı anında kontrol edilir. Akış **15 dakikada** kapanır
  (`TELEMETRY_SSE_MAX_LIFETIME_MS`); istemci yeniden bağlanır ve JWT + sahiplik yeniden doğrulanır.
- **25 saniyede** bir boş veri taşıyan `ping` olayı gönderilir (proxy idle-timeout'u). İstemciler
  boş `data`'yı yok saymalıdır.
- Olaylar cihaz başına ayrı kanaldan dağıtılır (`TelemetryEventsService.observeDevice`).
- Yayın **süreç-içidir**: birden fazla instance'ta istemci yalnızca bağlı olduğu instance'a düşen
  okumaları görür (bkz. [architecture](../architecture.md#11-tek-instance-varsayımları)).

## Depolama

`telemetries` Time Series: `metaField: deviceId`, `timeField: timestamp`, **granularity `minutes`**,
TTL 730 gün, ikincil index `{deviceId: 1, timestamp: -1}`.

Granularity `seconds`'tan `minutes`'a çıkarıldı (varsayılan raporlama aralığı 3600 sn iken `seconds`
bucket başına ~1 ölçüm düşürüyordu). Değişiklik `collMod` ile yapılır ve **geri alınamaz**
(granularity yalnızca büyütülebilir) — migration `20261124130000-iot-pipeline-hardening`.

## Bileşenler

| Dosya | Rol |
|-------|-----|
| `mqtt-consumer.service.ts` | MQTT bağlantısı, kimlik doğrulama, backpressure |
| `telemetry.service.ts` | Idempotent kayıt, geçmiş sorguları, SSE akışı |
| `telemetry-events.service.ts` / `telemetry-events.module.ts` | Süreç içi event bus → SSE yayını |
| `telemetry.constants.ts` | Time Series, doğrulama aralıkları, SSE/geçmiş sınırları |
| `dto/raw-telemetry.dto.ts` | `RawTelemetryDto` (ortak) + `MqttTelemetryDto` |
| `utils/telemetry-range.util.ts` | `parseTelemetryRange`, zaman penceresi kontrolü |
| `utils/sse-lifecycle.util.ts` | `withSseLifecycle` — heartbeat + azami ömür |

## Ortam değişkenleri

| Değişken | Varsayılan | Açıklama |
|----------|-----------|----------|
| `MQTT_URL` | `mqtt://localhost:1883` | Broker adresi |
| `MQTT_USERNAME` / `MQTT_PASSWORD` | — | API'nin broker kimliği |
| `MQTT_TLS` | `false` | `mqtts` + sertifika doğrulaması |
| `MQTT_REQUIRE_DEVICE_AUTH` | `true` | Payload'da `deviceSecret` zorunluluğu |
| `MQTT_SHARED_GROUP` | `animaiot-api` | Paylaşımlı abonelik grubu (boş → düz abonelik) |
| `MQTT_CLIENT_ID` | `animaiot-api-<hostname>` | Instance başına **sabit ve benzersiz** olmalı |
| `MQTT_MAX_IN_FLIGHT` | `32` | Eşzamanlı işlenen mesaj sınırı |
