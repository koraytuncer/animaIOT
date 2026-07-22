# OTA Modülü — `/ota`

> Kod: `apps/api/src/modules/ota/` · Şemalar: `firmwareversions`, `firmwareupdaterecords` ([database-schema.md](../database-schema.md))

**Cihaz tarafı** firmware güncelleme uçları: check → download → ack.
Admin tarafı (firmware yükleme, rollout kampanyaları) [firmware](firmware.md) modülündedir.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| POST | `/ota/check` | Device | Bekleyen güncelleme var mı? → varsa hedef sürüm + indirme bilgisi |
| GET | `/ota/check` | Device | Legacy check (query param'lı eski cihazlar için) |
| GET | `/ota/firmware/:id/download` | Device | Firmware binary indirir |
| POST | `/ota/ack` | Device | Güncelleme sonucunu bildirir (success/fail) → `FirmwareUpdateRecord` güncellenir |
| GET | `/ota/ack` | Device | Legacy ack (query param'lı) |

## Akış

```
Cihaz (periyodik) → POST /ota/check
  ├─ güncelleme yok → boş yanıt, cihaz normal döngüye döner
  └─ güncelleme var → GET /ota/firmware/:id/download
        → kurulum → reboot → POST /ota/ack {status: success|fail}
              → FirmwareUpdateRecord + rollout sayaçları güncellenir
```

## İş kuralları

- Cihazın hedef sürümü iki kaynaktan gelebilir: aktif **rollout** kampanyası veya admin'in
  cihaza tekil atadığı firmware (`POST /admin/devices/:id/firmware`).
- `ota-fail` senaryosu (bkz. [simulator](../panels/simulator.md)) fail ack yolunu test eder;
  başarısız denemeler rollout detayında görünür.
- Uçlar `@Public()` fakat cihaz kimliği check/ack gövdesindeki cihaz bilgisiyle doğrulanır.
