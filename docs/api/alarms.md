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

Değerlendirme telemetri kaydından sonra **asenkron** çalışır (ingest'i bloklamaz) ve aynı cihazın
okumaları **sırayla** işlenir. Okuma başına sabit maliyet: efektif kural (30 sn önbellekli, tek sorgu) +
cihazın aktif alarmları (tek sorgu); cihaz yeniden okunmaz.

1. Efektif alarm kuralı çözülür — scope önceliği **device → farm → partner → system** (ilk bulunan kazanır).
2. Eşik aşıldıysa ve aynı tip için aktif alarm yoksa yeni `Alarm` açılır → partner'a `alarm.created`.
   Açma atomik upsert'tir; `{deviceId, type}` üzerindeki partial unique index (yalnızca `active`)
   eşzamanlı iki değerlendirmenin / iki instance'ın çift alarm ve çift webhook üretmesini engeller.
3. Aktif alarm, değer **histerezis bandının dışına** dönünce `resolved` yapılır → `alarm.resolved`.

| Metrik | Histerezis payı |
|--------|-----------------|
| `bodyTemperature` | 0,2 °C |
| `heartRate` | 3 bpm |
| `batteryLevel` | 2 puan |

Örnek: üst sıcaklık eşiği 39,7 iken alarm 39,8'de açılır, ancak değer 39,5'e inmeden kapanmaz. Eşik
çevresinde salınan değer her okumada alarm aç/kapat (ve iki webhook) üretmez.

- **Debounce:** `ALARM_TRIGGER_CONSECUTIVE` (varsayılan `1`) — alarm açmak için art arda kaç okumada
  eşiğin aşılması gerektiği. Saatlik raporlamada gecikme yaratmamak için varsayılan 1'dir; sık
  raporlayan filolarda 2–3 önerilir. Sayaçlar süreç-içidir.
- Tamponlanmış / geç gelen (son değerlendirilenden eski zaman damgalı) okumalar güncel alarm
  durumunu değiştirmez.

Alarm dokümanı `deviceId`, `farmId?`, `partnerId?`, `animalId?`, `type`, eşik ve ölçülen değeri taşır —
üç panel de kendi kapsamındaki alarmları görür.
