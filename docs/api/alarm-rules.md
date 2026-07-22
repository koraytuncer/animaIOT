# Alarm Rules Modülü — `/partners/alarm-rules`, `/admin/alarm-rules`

> Kod: `apps/api/src/modules/alarm-rules/` · Şema: `alarmrules` ([database-schema.md](../database-schema.md))

Alarm **eşik tanımları**. Scope hiyerarşisi: `system` (varsayılan) → `farm`/`partner` → `device`;
değerlendirme sırasında en spesifik kural kazanır ([alarms](alarms.md)).

## Endpoint'ler

### Admin — sistem varsayılanları

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/admin/alarm-rules/system` | Admin | Sistem geneli varsayılan eşikler |
| PUT | `/admin/alarm-rules/system` | Admin | Sistem eşiklerini günceller |

### Partner — kendi eşikleri

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/partners/alarm-rules` | JWT (partner) | Partnerın efektif kuralı (override yoksa sistem varsayılanı) |
| PUT | `/partners/alarm-rules` | JWT (partner) | Partner override'ı oluşturur/günceller |
| DELETE | `/partners/alarm-rules` | JWT (partner) | Override'ı siler → sistem varsayılanına döner |

## İş kuralları

- Eşikler alarm tipi bazlıdır (sıcaklık min/max, nabız min/max, batarya, kapak).
- Partner kural değişikliği yalnızca kendi filosunu etkiler; sistem kuralını admin yönetir.
- Kural değişikliği anında etkilidir — sonraki telemetri değerlendirmesinde yeni eşikler kullanılır.
