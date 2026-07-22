# Animals Modülü — `/animals`

> Kod: `apps/api/src/modules/animals/` · Şemalar: `animals`, `animaltypes` ([database-schema.md](../database-schema.md))

Hayvan CRUD'u, tür/ırk taksonomisi, telemetri geçmişi ve canlı telemetri (SSE).
Tüm uçlar oturum sahibinin çiftliklerine sahiplik kontrolü yapar.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/animals/taxonomy` | JWT | Tür + ırk taksonomisi (seed data, `animaltypes`) |
| GET | `/animals/check-ear-tag?earTag=&excludeId=` | JWT | Küpe no benzersizlik kontrolü (form doğrulaması için) |
| GET | `/animals?farmId=` | JWT | Kullanıcının hayvanları (opsiyonel çiftlik filtresi) |
| GET | `/animals/:id` | JWT | Hayvan kaydı |
| GET | `/animals/:id/detail` | JWT | Zengin detay (aktif atama + son telemetri + alarm özeti) |
| GET | `/animals/:id/history` | JWT | Telemetri geçmişi (zaman aralığı sorgulu) |
| GET (SSE) | `/animals/:id/telemetry/stream` | JWT | Canlı telemetri akışı (`text/event-stream`) |
| POST | `/animals` | JWT | Hayvan oluşturur |
| PUT | `/animals/:id` | JWT | Hayvan günceller |
| DELETE | `/animals/:id` | JWT | Hayvan siler (soft delete) |

## İş kuralları

- `earTag` (küpe no) kullanıcı kapsamında benzersizdir; form `check-ear-tag` ile önceden doğrular.
- `history` ve SSE verisi [telemetry](telemetry.md) servisinden okunur; hayvana bağlı kayıtlar
  aktif [assignment](assignments.md) üzerinden eşleşmiştir.
- SSE akışı `TelemetryEventsService` üzerinden gerçek zamanlıdır — polling yoktur.
