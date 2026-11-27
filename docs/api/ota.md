# OTA Modülü — `/ota`

> Kod: `apps/api/src/modules/ota/` · Şemalar: `firmwareversions`, `firmwareupdaterecords` ([database-schema.md](../database-schema.md))

**Cihaz tarafı** firmware güncelleme uçları: check → download → ack.
Admin tarafı (firmware yükleme, rollout kampanyaları) [firmware](firmware.md) modülündedir.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| POST | `/ota/check` | Device (gövde) | Bekleyen güncelleme var mı? → varsa hedef sürüm + indirme bilgisi |
| GET | `/ota/firmware/:id/download` | Device (**başlık**) | Firmware binary indirir; `Range` destekler |
| POST | `/ota/ack` | Device (gövde) | Güncelleme sonucunu bildirir → `FirmwareUpdateRecord` + rollout sayaçları |

> **Kaldırıldı:** `GET /ota/check` ve `GET /ota/ack` (query param'lı legacy uçlar). Cihaz sırrını
> URL'de taşıyorlardı; URL'ler istek/erişim loglarına yazıldığı için sır sızıyordu.

### Kimlik doğrulama

Cihaz sırrı **asla query string'de taşınmaz**.

| Uç | Kimlik nerede |
|----|---------------|
| `POST /ota/check`, `POST /ota/ack` | JSON gövdesi: `deviceCode`, `deviceSecret` |
| `GET /ota/firmware/:id/download` | Başlıklar: `x-device-code`, `x-device-secret` |

`check` ve `ack` kimlik hatasında sessizce `{ update: false }` / `{ ok: false }` döner (cihaz varlığı
sızdırılmaz); `download` 401 döner.

### `POST /ota/check`

```json
{ "deviceCode": "HYO-A26-0001", "deviceSecret": "ds_…", "firmwareVersion": "1.0.0",
  "hardwareType": "ESP32", "bootloaderVersion": "1.2.0", "channel": "stable" }
```

Güncelleme varsa:

```json
{ "update": true, "version": "1.2.0", "firmwareId": "…",
  "url": "/ota/firmware/<id>/download", "sha256": "<64 hex>", "size": 482304,
  "attempt": 1, "forced": true, "configHash": "…" }
```

Cihaz indirdiği dosyanın SHA-256'sını `sha256` ile **doğrulamalıdır**; uyuşmazsa flash'lamaz ve
`success: false` ack yollar.

### `GET /ota/firmware/:id/download`

- Cihaz yalnızca **kendisi için açılmış aktif güncelleme kaydının** firmware'ini indirebilir.
  Aktif kayıt yoksa `403 ota.error.noActiveUpdate` (başka donanımın / kanalın dosyası indirilemez).
- `Range: bytes=N-` → `206 Partial Content` + `Content-Range` (zayıf bağlantıda kaldığı yerden devam).
  Karşılanamayan aralık → `416`. Yanıtta `Accept-Ranges: bytes` ve `x-firmware-sha256` başlıkları döner.
- `:id` geçerli bir ObjectId olmalıdır (aksi halde 400).

### `POST /ota/ack`

```json
{ "deviceCode": "…", "deviceSecret": "…", "version": "1.2.0", "success": true, "errorMessage": "…?" }
```

`success` **zorunlu ve gerçek boolean**'dır (`"false"` / `0` kabul edilmez → 400). Önceden opsiyoneldi
ve boolean olmayan değer başarı sayılıyordu.

## Akış

```
Cihaz (periyodik) → POST /ota/check
  ├─ güncelleme yok → { update: false }, cihaz normal döngüye döner
  └─ güncelleme var → GET /ota/firmware/:id/download (x-device-* başlıkları)
        → SHA-256 doğrula → kurulum → reboot → POST /ota/ack { success }
              → FirmwareUpdateRecord kapanır, rollout sayacı atomik artar
```

## İş kuralları

- **Hız sınırı cihaz başınadır** (`DeviceRateLimitGuard`): `DEVICE_RATE_LIMIT_PER_MIN` (varsayılan 60/dk
  cihaz başına) + IP başına geniş tavan (`DEVICE_RATE_LIMIT_IP_PER_MIN`, varsayılan 6000/dk).
  Global IP sınırı bu uçlarda atlanır — aynı NAT arkasındaki filo tek kovayı paylaşmaz.
- **Deneme sayımı:** cihazın `success: false` ack'i `attempt`'i artırır; `MAX_OTA_ATTEMPTS` (3)'e
  ulaşınca kayıt `failed` olur.
- **Ack gelmeyen cihaz:** her yeni indirme `downloadCount`'u artırır. Cihaz `MAX_OTA_DOWNLOADS` (5) kez
  indirip hiç ack göndermediyse (flash sırasında çöküyor) bir sonraki `check`'te kayıt `failed`
  kapatılır; cihaz sonsuza kadar `update: true` almaz.
- **Zaman aşımı:** `OTA_RECORD_STALE_HOURS` (varsayılan 168 saat) boyunca sonuçlanmayan aktif kayıtlar
  saatlik iş tarafından `failed` yapılır (hiç bağlanmayan cihaz rollout'u açık tutmaz).
- Cihaz başına **tek aktif kayıt** vardır (partial unique index). Yeni rollout, cihazın önceki aktif
  kaydını iptal eder ("superseded").
- **Geri dönüş (rollback):** durdurulan / "iptal et ve geri al" ile iptal edilen rollout'un cihazları
  için açılan `isRollback: true` kayıtlar cihaza normal güncelleme gibi görünür (`check` eski sürümü
  döner) — cihaz tarafında ayrı bir uç veya alan yoktur. Bu kayıtlarda kanal eşleşmesi aranmaz;
  sonuçları rollout'un başarı/hata sayaçlarını etkilemez (bkz. [firmware](firmware.md#otomatik-geri-dönüş-rollback)).
- `ota-fail` senaryosu (bkz. [simulator](../panels/simulator.md)) fail ack yolunu test eder.

## Ortam değişkenleri

| Değişken | Varsayılan | Açıklama |
|----------|-----------|----------|
| `DEVICE_RATE_LIMIT_PER_MIN` | `60` | Cihaz başına dakikalık istek sınırı (device-gateway + ota) |
| `DEVICE_RATE_LIMIT_IP_PER_MIN` | `6000` | IP başına tavan |
| `OTA_RECORD_STALE_HOURS` | `168` | Aktif kaydın zaman aşımı (0 → kapalı) |
