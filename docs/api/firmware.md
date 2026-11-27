# Firmware Modülü — `/admin/firmware`

> Kod: `apps/api/src/modules/firmware/` · Şemalar: `firmwareversions`, `firmwarerollouts`, `firmwareupdaterecords` ([database-schema.md](../database-schema.md))

Firmware binary kataloğu ve OTA dağıtım (rollout) kampanyalarının **admin tarafı**.
Cihaz tarafı polling/ack uçları [ota](ota.md) modülündedir.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/admin/firmware` | Admin | Firmware sürüm kataloğu |
| GET | `/admin/firmware/rollouts` | Admin | Rollout kampanyaları (en yeni 200) |
| GET | `/admin/firmware/rollouts/:rolloutId` | Admin | Rollout detayı + cihaz kayıtları (en yeni 1000) |
| POST | `/admin/firmware/rollouts/:rolloutId/cancel` | Admin (admin+) | Rollout'u iptal eder (yalnızca `pending` / `in_progress`); `{ rollback: true }` ile geri alır |
| GET | `/admin/firmware/:id/download` | Admin | Binary'yi indirir (panelden doğrulama için) |
| GET | `/admin/firmware/:id/devices` | Admin | Bu sürümü koşan cihazlar |
| GET | `/admin/firmware/:id` | Admin | Firmware detayı + son 200 rollout / 200 güncelleme kaydı |
| POST | `/admin/firmware` | Admin (admin+) | Firmware yükler (multipart → `FirmwareStorageService`) |
| DELETE | `/admin/firmware/:id` | Admin (admin+) | Firmware siler (soft delete — tek güncelleme, transaction değil) |
| POST | `/admin/firmware/:id/rollout` | Admin (admin+) | Rollout kampanyası başlatır (`DeployFirmwareUseCase`, **transaction**) |

Tüm `:id` / `:rolloutId` parametreleri ObjectId olarak doğrulanır (geçersizse 400).

## Firmware yükleme — `POST /admin/firmware`

Multipart alanları: `file` + `version`, `hardwareType`, `releaseNote?`, `channel?`,
`supportedHardware[]?`, `minimumBootloader?`, **`expectedSha256?`**.

- Dosya belleğe alınmaz: multer `diskStorage` ile işletim sistemi geçici dizinine akıtılır, SHA-256
  akıtılarak hesaplanır ve depoya taşınır. Geçici dosya her durumda (DTO/servis hatası dahil) silinir.
- Uzantı (`.bin`, `.hex`, `.fw`) dosya okunmadan **önce** kontrol edilir (`fileFilter`).
- `expectedSha256` (64 hex) verilirse sunucunun hesapladığı özetle karşılaştırılır; uyuşmazsa
  `400 admin.firmware.error.checksumMismatch`. Yükleme sırasındaki bozulmayı / yanlış dosyayı yakalar.
- Boyut sınırı: `FIRMWARE_MAX_FILE_SIZE_MB` (varsayılan 50).

> **Kod imzalama yok.** SHA-256 yalnızca aktarım bütünlüğünü korur; API veya admin hesabı ele
> geçirilirse keyfi firmware dağıtılabilir. Kalıcı çözüm: imzalı imaj + bootloader'da imza doğrulaması
> (kapsam dışı, yol haritasında).

> **Depolama yerel disktedir** (`FIRMWARE_STORAGE_PATH`). Geçici konteynerlerde kalıcı volume bağlanmalı;
> birden fazla API instance'ı aynı volume'u paylaşmalıdır (bkz. [architecture](../architecture.md#11-tek-instance-varsayımları)).

## Rollout oluşturma — `POST /admin/firmware/:id/rollout`

| Alan | Açıklama |
|------|----------|
| `targetType` + `target` | `devices` / `partners` / `hardware_type` / `config_profile` / `all` |
| `scheduleType` | `immediate` (varsayılan) veya `scheduled` |
| `scheduledAt` | ISO 8601 — `scheduled` için zorunlu |
| `percentage` | 1–100 — **kademeli (staged) rollout** |
| `failureThresholdPercent` | 1–100 — otomatik durdurma eşiği (yoksa `OTA_ROLLOUT_FAILURE_THRESHOLD_PERCENT`) |
| `rollbackFirmwareId` | Opsiyonel **geri dönüş sürümü** — durdurma / "iptal et ve geri al" anında kullanılır (aşağıya bakın). Var olmalı, dağıtılan sürümden farklı olmalı ve en az bir ortak donanımı desteklemeli; aksi halde `400 admin.firmware.error.invalidRollbackFirmware` |

Yanıt: `{ rollout, targeted, eligible, selected, skipped }` — `selected` yüzde uygulandıktan sonra
gerçekten kayıt açılan cihaz sayısıdır.

### Kademeli rollout (`percentage`)

- Hedeflenen ve OTA'ya uygun cihazlar `sha256(firmwareId + deviceId)` değerine göre sıralanır;
  ilk `ceil(n × yüzde / 100)` cihaz seçilir (uygun cihaz varsa en az 1).
- Seçim **deterministiktir** ve aynı firmware için **monotondur**: %10 kohortu, %50 kohortunun alt
  kümesidir. Yüzdeyi artırmak için aynı firmware'e daha yüksek yüzdeyle yeni rollout açılır;
  zaten hedef sürümde olan cihazlar atlanır, yalnızca yeni cihazlara kayıt açılır.
- `rollout.eligibleDevices` uygun cihaz sayısını, `rollout.totalDevices` seçilen kohortu gösterir.

### Planlı rollout (`scheduled`)

- Rollout `pending` oluşturulur, cihaz kaydı açılmaz.
- `RolloutSchedulerService` (her dakika, `@nestjs/schedule`) zamanı gelenleri başlatır: rollout
  tek transaction içinde **atomik üstlenilir** (`status: pending` koşullu güncelleme), kohort o anki
  filoya göre yeniden hesaplanır ve kayıtlar açılır. Birden fazla instance aynı rollout'u iki kez başlatmaz.
- Başlamadan önce `cancel` edilebilir.

### Otomatik durdurma

Tamamlanan güncellemeler içinde hata oranı eşiğe ulaşırsa (ve en az
`OTA_ROLLOUT_HALT_MIN_FAILURES` hata varsa) rollout durdurulur: durum `failed`, `haltedAt` +
`haltReason` set edilir, bekleyen cihaz kayıtları `cancelled` olur — kalan cihazlar firmware'i almaz —
ve aynı transaction içinde **otomatik geri dönüş** kuyruğa alınır (aşağıda).

### Otomatik geri dönüş (rollback)

Tetikleyiciler: **otomatik durdurma** (her zaman) ve admin'in **"iptal et ve geri al"** seçimi
(`POST /admin/firmware/rollouts/:rolloutId/cancel` gövdesi `{ "rollback": true }`; gövdesiz / `false`
yalnızca iptal eder). Yanıt: `{ ok: true, rollbackDeviceCount?, rollbackSkippedCount? }`.

- **Kimler geri döner:** rollout'un yeni sürümü almış veya almaya çalışmış cihazları — `success`
  kayıtlar ile en az bir kez indirilmiş (`downloadCount > 0` / `in_progress`) kayıtlar. Hiç
  indirilmemiş, iptal/supersede edilmiş kayıtlar dahil edilmez. Zaten hedef sürümde olan, başarısız
  olup rollout öncesi sürümünde kalan veya sonradan başka sürüme geçmiş cihazlara dokunulmaz.
- **Hedef sürüm:** rollout'un `rollbackFirmwareId`'si; seçilmemişse ya da cihazın donanımı/bootloader'ı
  ile uyumsuzsa cihazın **rollout öncesi sürümü** — kayıttaki `fromFirmwareId` (yeni kayıtlarda
  saklanır), yoksa `fromVersion` ile katalogda eşleşen uyumlu sürüm.
- **Atlananlar:** uyumlu hedef sürümü bulunamayan veya başka rollout'tan aktif kaydı olan cihazlar
  (`rollbackSkippedCount`; cihaz başına tek aktif kayıt kuralı korunur).
- **Cihaz sözleşmesi değişmez:** her cihaz için `isRollback: true` olan yeni bir `pending`
  `FirmwareUpdateRecord` açılır (`rolloutId` = geri alınan rollout, `firmwareId`/`toVersion` = eski
  sürüm). Cihaz bir sonraki `POST /ota/check`'te eski sürümü normal bir güncelleme gibi alır →
  download → ack. Geri dönüş kaydı **kanal filtresinden muaftır** (donanım/bootloader kontrolü geçerli).
- **Idempotent / çok instance güvenli:** durdurma ve iptal `status` koşullu güncellemeyle, geri dönüş
  ise `rolledBackAt` yokken koşullu güncellemeyle **tek kez** üstlenilir; aday okuma, iptal ve geri
  dönüş kayıtları aynı transaction'dadır (ya hepsi ya hiçbiri).
- **Rollout alanları:** `rolledBackAt`, `rollbackTrigger` (`halt` | `cancel`), `rollbackDeviceCount`,
  `rollbackSkippedCount`. Geri dönüş kayıtları rollout'un `successCount`/`failedCount` sayaçlarına
  girmez; `GET /admin/firmware/rollouts/:rolloutId` yanıtında ayrıca `rollbackProgress`
  (`total`/`pending`/`inProgress`/`success`/`failed`/`cancelled`) döner, `records` geri dönüş
  kayıtlarını da içerir.
- **Denetim kaydı:** admin iptali `firmware_rollout_cancelled` (`details.rollback`, sayılar) olarak
  yazılır. Otomatik durdurma/geri dönüş bir admin eylemi olmadığından denetim kaydı yerine
  `RolloutService` hata logu düşer.

## Rollout yaşam döngüsü

```
pending ──(immediate / zamanı gelen scheduled)──► in_progress ──► success   (tüm kayıtlar başarılı)
   │                                                  │      └──► failed    (en az bir hata / otomatik durdurma → geri dönüş)
   └──────────────── cancel ──────────────────────────┴──────► cancelled (rollback: true → geri dönüş)
```

1. Kayıt açılırken cihazın başka rollout'tan kalan aktif kaydı varsa iptal edilir ("superseded");
   cihaz başına tek aktif kayıt unique index ile garanti edilir.
2. Cihazlar `POST /ota/check` ile hedef sürümü öğrenir, indirir, `ack` yollar.
3. Sayaçlar (`successCount` / `failedCount`) her ack'te atomik `$inc` ile güncellenir; aktif kayıt
   kalmayınca rollout kapanır. (Önceden her ack rollout'un tüm kayıtlarını okuyordu.)
4. Uygun cihazı olmayan rollout açık kalmaz — hemen `success` (0 cihaz) olarak kapanır.
5. `cancel` yalnızca `pending` / `in_progress` için geçerlidir; tamamlanmış rollout'ta
   `400 admin.firmware.error.rolloutNotCancellable`.

## Ortam değişkenleri

| Değişken | Varsayılan | Açıklama |
|----------|-----------|----------|
| `FIRMWARE_STORAGE_PATH` | `./storage/firmware` | Binary deposu (yerel disk) |
| `FIRMWARE_MAX_FILE_SIZE_MB` | `50` | Yükleme sınırı |
| `OTA_ROLLOUT_FAILURE_THRESHOLD_PERCENT` | `30` | Otomatik durdurma eşiği (0 → kapalı) |
| `OTA_ROLLOUT_HALT_MIN_FAILURES` | `3` | Durdurma için gereken en az hata sayısı |
| `OTA_RECORD_STALE_HOURS` | `168` | Sonuçlanmayan cihaz kaydının zaman aşımı |

## Modül yapısı

Zengin domain örneği: `controllers/`, `services/` (firmware, rollout, rollout-scheduler, storage),
`use-cases/deploy-firmware.use-case.ts` (yalnızca orkestrasyon), `dto/`, `schemas/`, `config/`, `utils/`.
Admin panelindeki **OTA** sayfası bu modülün uçlarını tüketir (ayrı backend kaynağı yoktur).
