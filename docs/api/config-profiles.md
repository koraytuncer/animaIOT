# Config Profiles Modülü — `/admin/config-profiles`

> Kod: `apps/api/src/modules/config-profiles/` · Şema: `configprofiles` ([database-schema.md](../database-schema.md))

Yeniden kullanılabilir **cihaz çalışma konfigürasyonu şablonları** (ölçüm periyodu,
raporlama aralığı vb.). Profil yalnızca şablondur — cihaza uygulanması ve efektif config
hesabı [devices](devices.md) domain'indeki `DeviceRuntimeConfigService`'tedir.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/admin/config-profiles` | Admin | Profil listesi |
| GET | `/admin/config-profiles/:id` | Admin | Profil detayı |
| POST | `/admin/config-profiles` | Admin | Profil oluşturur |
| PUT | `/admin/config-profiles/:id` | Admin | Profil günceller |
| DELETE | `/admin/config-profiles/:id` | Admin | Profil siler (soft delete) |

## İş kuralları

- Cihaza profil atama: `PUT /admin/devices/:id/config` veya toplu `PUT /admin/devices/bulk-config`.
- Profil güncellenince o profili kullanan cihazların efektif `configHash`'i değişir →
  cihazlar bir sonraki telemetri turunda yeni config'i çeker ([device-gateway](device-gateway.md)).
