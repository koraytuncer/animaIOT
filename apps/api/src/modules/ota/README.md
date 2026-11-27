# OTA Modülü

> Kanonik doküman: [docs/api/ota.md](../../../../../docs/api/ota.md) — bu dosya yalnızca kod haritasıdır.

## Amaç

Saha cihazlarının **firmware güncelleme** döngüsü: güncelleme kontrolü (polling), firmware indirme ve
kurulum onayı (ack). Firmware deposu ve rollout yönetimi [firmware](../firmware/) modülündedir.

## Bağlı modüller

| Modül | İlişki |
|-------|--------|
| [Devices](../devices/README.md) | `DeviceAuthService` (kimlik), `DeviceRuntimeConfigService` (OTA politikası/kanalı, `configHash`) |
| Firmware | `FirmwareVersion`, `FirmwareUpdateRecord`, `RolloutService.recordOutcome`, `FirmwareStorageService` |
| [Device Gateway](../device-gateway/README.md) | `DeviceRateLimitGuard` (cihaz başına hız sınırı) |

## Endpoint'ler

| Method | Path | Kimlik | Açıklama |
|--------|------|--------|----------|
| `POST` | `/api/ota/check` | gövde: `deviceCode`, `deviceSecret` | Güncelleme var mı? |
| `GET` | `/api/ota/firmware/:id/download` | başlık: `x-device-code`, `x-device-secret` | Binary indir (`Range` destekli) |
| `POST` | `/api/ota/ack` | gövde | Kurulum sonucu (`success` zorunlu boolean) |

Legacy `GET /ota/check` ve `GET /ota/ack` kaldırıldı — sırrı URL'de taşıyorlardı.

### `POST /api/ota/check` yanıtı

```json
{
  "update": true,
  "version": "1.2.0",
  "firmwareId": "…",
  "url": "/ota/firmware/<id>/download",
  "sha256": "<64 hex>",
  "size": 482304,
  "attempt": 1,
  "forced": true,
  "configHash": "16 hex"
}
```

Güncelleme yoksa `{ "update": false, "configHash": "…" }`; kimlik hatasında `{ "update": false }`.

## Uygunluk (eligibility) kuralları

1. Efektif `updatePolicy` = `ota` (profil kaynaklı cihazda profilden gelir)
2. Cihaz için aktif (`pending` / `in_progress`) bir `FirmwareUpdateRecord` var
3. Donanım (`supportedHardware`) ve bootloader (`minimumBootloader`) uyumlu
4. Firmware kanalı cihazın kanalıyla aynı — geri dönüş kaydında (`isRollback`) aranmaz

## Hata / zaman aşımı yönetimi

- `success: false` ack → `attempt` artar; `MAX_OTA_ATTEMPTS` (3)'te kayıt `failed`.
- Ack gelmeden `MAX_OTA_DOWNLOADS` (5) indirme → kayıt `failed` (flash sırasında çöken cihaz).
- `OTA_RECORD_STALE_HOURS` boyunca sonuçlanmayan kayıt saatlik iş tarafından `failed` yapılır.
- Her sonuç rollout sayacını atomik artırır; hata oranı eşiği aşılırsa rollout durdurulur ve yeni
  sürümü almış cihazlar geri dönüş kuyruğuna alınır. Geri dönüş kayıtlarının sonucu sayaçlara girmez.
