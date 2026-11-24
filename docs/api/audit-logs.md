# Audit Logs Modülü — `/admin/audit-logs`

> Kod: `apps/api/src/modules/audit-logs/` · Şema: `auditlogs` ([database-schema.md](../database-schema.md))

Admin panelindeki önemli mutasyonların denetim kaydı (kim, ne, ne zaman, hangi kaynak).

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/admin/audit-logs` | Admin | Denetim kayıtlarını listeler (sayfalama + filtre sorguları) |

## Yazma yolu

HTTP ucu yoktur — kayıtlar diğer admin controller'larının `AuditLogsService` inject etmesiyle
yazılır (ör. cihaz silme, partner onayı, firmware rollout, admin user CRUD).

## Notlar

- Kayıtlar salt okunurdur; silme/güncelleme ucu bilinçli olarak yoktur.

- Sorgu parametreleri: `action` (bilinen aksiyonlardan biri), `adminUserId` (ObjectId), `from` / `to`
  (ISO 8601), `page`, `limit`. Sayfalama verilmezse en yeni 1000 kayıt döner (üst sınır 5000).
- Otomatik silme (TTL/retention) yoktur — denetim izi bilinçli olarak korunur.
