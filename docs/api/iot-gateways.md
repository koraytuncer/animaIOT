# IoT Gateways Modülü — `/admin/gateways`

> Kod: `apps/api/src/modules/iot-gateways/` · Şema: `gateways` ([database-schema.md](../database-schema.md))

LoRa/MQTT **gateway envanteri** — sahadaki köprü cihazların kaydı ve takibi.
Yönetim yalnızca admin panelindedir.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/admin/gateways` | Admin | Gateway listesi |
| GET | `/admin/gateways/:id` | Admin | Gateway detayı |
| POST | `/admin/gateways` | Admin | Gateway kaydı oluşturur |
| PUT | `/admin/gateways/:id` | Admin | Gateway günceller |
| DELETE | `/admin/gateways/:id` | Admin | Gateway siler (soft delete) |

## Notlar

- Envanter amaçlıdır; telemetri akışı gateway kaydından bağımsız olarak MQTT/HTTP ile gelir
  ([telemetry](telemetry.md), [device-gateway](device-gateway.md)).
