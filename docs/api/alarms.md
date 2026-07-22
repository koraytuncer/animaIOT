# Alarms Modülü — `/alarms`, `/partners/alarms`, `/admin/alarms`

> Kod: `apps/api/src/modules/alarms/` · Şema: `alarms` ([database-schema.md](../database-schema.md))

Eşik aşımı **olayları**. Eşik **tanımları** ayrı modüldedir: [alarm-rules](alarm-rules.md).

## Alarm tipleri ve durumları

| Tip | Açıklama |
|-----|----------|
| `high_temperature` / `low_temperature` | Vücut sıcaklığı eşik aşımı |
| `high_heart_rate` / `low_heart_rate` | Nabız eşik aşımı |
| `low_battery` | Düşük batarya |
| `cover_open` | Tasma kapağı açıldı (kurcalama) |

Durum: `active` → `resolved` (değer normale dönünce otomatik çözülür, `resolvedAt` yazılır).

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/alarms` | JWT (bireysel) | Kullanıcının hayvan/cihaz alarmları (filtre sorguları destekler) |
| GET | `/partners/alarms` | JWT (partner) | Partner filosunun alarmları |
| GET | `/admin/alarms` | Admin | Tüm alarmlar |
| GET | `/v1/alarms` | API Key | Partner entegrasyonu (bkz. [partners](partners.md)) |

## Üretim akışı (`AlarmEvaluationService`)

1. Her telemetri kaydında ilgili alarm kuralı çözülür (scope önceliği: device > farm > system).
2. Eşik aşıldıysa ve aynı tip için aktif alarm yoksa yeni `Alarm` açılır →
   partner'a `alarm.created` webhook'u.
3. Değer normale döndüyse aktif alarm `resolved` yapılır → `alarm.resolved` webhook'u.

Alarm dokümanı `deviceId`, `farmId?`, `partnerId?`, `animalId?`, `type`, eşik ve ölçülen değeri taşır —
üç panel de kendi kapsamındaki alarmları görür.
