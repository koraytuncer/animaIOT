# Firmware Modülü — `/admin/firmware`

> Kod: `apps/api/src/modules/firmware/` · Şemalar: `firmwareversions`, `firmwarerollouts`, `firmwareupdaterecords` ([database-schema.md](../database-schema.md))

Firmware binary kataloğu ve OTA dağıtım (rollout) kampanyalarının **admin tarafı**.
Cihaz tarafı polling/ack uçları [ota](ota.md) modülündedir.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/admin/firmware` | Admin | Firmware sürüm kataloğu |
| GET | `/admin/firmware/rollouts` | Admin | Tüm rollout kampanyaları |
| GET | `/admin/firmware/rollouts/:rolloutId` | Admin | Rollout detayı + cihaz bazlı ilerleme |
| POST | `/admin/firmware/rollouts/:rolloutId/cancel` | Admin (admin+) | Rollout'u iptal eder |
| GET | `/admin/firmware/:id/download` | Admin | Binary'yi indirir (panelden doğrulama için) |
| GET | `/admin/firmware/:id/devices` | Admin | Bu sürümü koşan cihazlar |
| GET | `/admin/firmware/:id` | Admin | Firmware detayı |
| POST | `/admin/firmware` | Admin (admin+) | Firmware yükler (multipart upload → `FirmwareStorageService`) |
| DELETE | `/admin/firmware/:id` | Admin (admin+) | Firmware siler (**transaction**, soft delete) |
| POST | `/admin/firmware/:id/rollout` | Admin (admin+) | Rollout kampanyası başlatır (`DeployFirmwareUseCase`, **transaction**) |

## Rollout yaşam döngüsü

1. `POST /:id/rollout` — hedef cihazlar seçilir, her cihaz için `FirmwareUpdateRecord` açılır.
2. Cihazlar `POST /ota/check` ile hedef sürümü öğrenir, indirir, `ack` yollar.
3. Rollout detayı cihaz bazında pending / success / fail sayaçlarını gösterir.
4. Gerekirse `cancel` — bekleyen cihazlar güncellemeyi almaz.

## Modül yapısı

Zengin domain örneği: `controllers/`, `services/` (firmware, rollout, storage),
`use-cases/deploy-firmware.use-case.ts` (yalnızca orkestrasyon), `dto/`, `schemas/`, `config/`.
Admin panelindeki **OTA** sayfası bu modülün uçlarını tüketir (ayrı backend kaynağı yoktur).
