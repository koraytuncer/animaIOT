# Telemetry Modülü — MQTT + SSE altyapısı

> Kod: `apps/api/src/modules/telemetry/` · Şema: `telemetries` — **Time Series**, 2 yıl retention ([database-schema.md](../database-schema.md))

Cihaz sensör verisinin toplandığı ve dağıtıldığı modül. **Kendi HTTP controller'ı yoktur** —
veri girişi iki yoldan gelir, çıkışı diğer modüllerin uçlarından yapılır.

## Giriş yolları

| Yol | Bileşen | Doğrulama |
|-----|---------|-----------|
| MQTT | `MqttConsumerService` — broker'a bağlanır, telemetri topic'ini dinler | Broker seviyesi |
| HTTP | `POST /device-gateway/telemetry` ([device-gateway](device-gateway.md)) | deviceCode + deviceSecret |

## Akış

```
Cihaz → MQTT/HTTP → TelemetryService.save
  → Device lookup (deviceCode)
  → Aktif Assignment lookup → animalId/farmId zenginleştirme
  → telemetries (Time Series) insert
  → TelemetryEventsService.emit → SSE abonelerine push
  → AlarmEvaluationService → eşik kontrolü (bkz. alarms.md)
```

## Çıkış yolları (okuma)

| Tüketici | Uç |
|----------|-----|
| Bireysel panel | `GET /animals/:id/history`, SSE `GET /animals/:id/telemetry/stream` |
| Partner paneli | SSE `GET /partners/devices/:id/telemetry/stream` |
| Dashboard | `GET /dashboard/summary` (son telemetri özetleri) |

## Bileşenler

| Dosya | Rol |
|-------|-----|
| `mqtt-consumer.service.ts` | MQTT bağlantısı + mesaj parse |
| `telemetry.service.ts` | Kayıt oluşturma ve sorgulama |
| `telemetry-events.service.ts` / `telemetry-events.module.ts` | Süreç içi event bus → SSE yayını |
| `telemetry.constants.ts` | Topic/alan sabitleri |

## İş kuralları

- Bilinmeyen `deviceCode` mesajları loglanır ve atlanır.
- Aktif atama yoksa kayıt yalnızca cihaza bağlanır (animalId boş).
- Time Series koleksiyonu sayesinde sorgular zaman aralığı bazlı ve ucuzdur; retention 2 yıl.
