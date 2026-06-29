# Telemetry Modülü

## Amaç

Cihazlardan gelen **MQTT telemetri** mesajlarını dinler, parse eder ve MongoDB'ye yazar. Hayvan ataması varsa kayıt hayvana bağlanır.

> Bu modülün **HTTP controller'ı yoktur**. Veri girişi yalnızca MQTT üzerinden.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Devices](../devices/README.md) | `deviceCode` ile cihaz bulunur |
| [Assignments](../assignments/README.md) | Aktif atama → `animalId` |
| [Animals](../animals/README.md) | Geçmiş endpoint'i telemetri okur |
| [Dashboard](../dashboard/README.md) | Son telemetri özeti |

## Bileşenler

| Dosya | Rol |
|-------|-----|
| `mqtt-consumer.service.ts` | MQTT broker'a bağlanır, topic dinler |
| `telemetry.service.ts` | Kayıt oluşturma, sorgulama |
| `telemetry.schema.ts` | Telemetri doküman yapısı |

## Akış

```mermaid
flowchart TD
  D[Cihaz MQTT publish] --> B[Broker]
  B --> M[MqttConsumerService]
  M --> TS[TelemetryService.save]
  TS --> DV[Device lookup deviceCode]
  DV --> AS[Assignment lookup]
  AS --> DB[(Telemetry collection)]
```

## MQTT (HTTP değil)

Topic ve payload formatı `mqtt-consumer.service.ts` içinde tanımlıdır. Tipik alanlar:

- `deviceCode` — cihaz kimliği
- Sensör değerleri (sıcaklık, aktivite vb.)
- `timestamp`

## Veri Modeli

**Telemetry** — `deviceId`, `deviceCode`, `animalId?`, `farmId?`, `payload`, `receivedAt`

## Programatik API

Diğer modüller `TelemetryService` inject ederek kullanır:

- `AnimalsService` — `/animals/:id/history`
- `DashboardService` — özet metrikler

## İş Kuralları

- Bilinmeyen `deviceCode` mesajları loglanır / atlanır.
- Atama yoksa kayıt yalnızca cihaza bağlı kalır.
