# AnimaIOT — Sistem Mimarisi ve İşleyiş

> Hayvan takip IoT platformu: tasma cihazları hayvanların sıcaklık / nabız / aktivite / batarya
> verilerini gönderir; sistem bunları toplar, alarm üretir, panellere canlı yansıtır ve
> partner sistemlerine webhook ile iletir.

## 1. Büyük resim

```
┌─────────────┐  HTTP (device-gateway, ota)          ┌──────────────────┐
│ IoT Cihaz    │ ───────────────────────────────────► │                  │
│ (veya        │  MQTT (telemetri)                    │   NestJS API     │──► MongoDB (replica set)
│  simülatör)  │ ───────────────► Broker ───────────► │   /api           │──► SMTP (mail)
└─────────────┘                                       │                  │──► Partner webhook (HMAC)
                                                      └──────┬───────────┘
                              REST + SSE                     │
        ┌───────────────┬───────────────┬────────────────────┤
        ▼               ▼               ▼                    ▼
   apps/web        apps/admin      apps/mobile        /v1 (API key)
   çiftçi+partner  yönetim         çiftçi             partner entegrasyonu
```

- **Tek API**: tüm istemciler `apps/api`'yi `/api` prefix'i ile tüketir.
- **Cihaz sözleşmesi**: cihazın API'ye dokunduğu tek yer `device-gateway` + `ota` modülleri
  (+ MQTT). Simülatör de yalnızca bu sözleşmeyi konuşur — gerçek firmware geldiğinde API değişmez.

## 2. İki paralel sahiplik hiyerarşisi

Sistemin en kritik tasarım kararı: **iki ayrı sahiplik ağacı** vardır ve yalnızca
`Assignment` üzerinden kesişirler.

```
Partner (şirket/tenant)                    User (bireysel çiftçi)
  └─ Device (cihaz filosu)                 └─ Farm (çiftlik)
        │                                        └─ Animal (hayvan, küpe no)
        │                                              │
        └────────── Assignment (deviceId ↔ animalId, start/endDate) ──────┘
```

- **Partner** (`accountType=company`): cihaz filosu, webhook, gateway, ticket, alarm kuralı gibi
  B2B özellikleri kullanır. Self-registration yoktur — partner yalnızca admin tarafından oluşturulur.
- **Bireysel kullanıcı** (`accountType=individual`): çiftlik ve hayvanlarını yönetir,
  cihazı `claim` ederek sahiplenir ve hayvana atar.
- **Device** hem `farmId` (bireysel akış) hem `assignedToPartnerId` (partner akışı) taşır —
  aynı model iki sahiplik yolunu da destekler.
- **Admin** (`accountType=admin`): sistemi yöneten üçüncü sınıf. Roller:
  `superadmin > admin > support > observer` (`@Roles(AccountType.Admin)` + `@MinAdminRole(...)`).

Detaylı şema: [database-schema.md](database-schema.md)

## 3. Kimlik doğrulama modelleri

| Mekanizma | Kimin için | Nasıl |
|-----------|-----------|-------|
| JWT + refresh token | Web/admin/mobile kullanıcıları ve partner girişi | Refresh **rotation + reuse detection** (`RefreshTokenService`); 401'de istemci sessiz refresh dener, token geçersizse logout. **Web/admin:** refresh token httpOnly cookie'de (`x-auth-session` başlığı), access token yalnızca bellekte. **Mobil:** token çifti gövdede, SecureStore'da saklanır. Tüm istemciler `@repo/http` çekirdeğini kullanır ([packages.md](packages.md)) |
| API Key | Partner sunucu-sunucu entegrasyonu | `ApiKeyGuard` — `/api/v1/*` uçları |
| Device secret | Cihazlar | `deviceCode + deviceSecret` — HTTP'de JSON gövdesinde (`/device-gateway/*`, `/ota/check`, `/ota/ack`), OTA indirmede `x-device-code` / `x-device-secret` başlıklarında, MQTT'de payload içinde. Hepsi `DeviceAuthService` ile doğrulanır; sır **asla URL'de** taşınmaz |
| Public | Cihaz OTA, health, login/register | `@Public()` decorator |

## 4. Veri akışı — telemetriden ekrana

1. **Ingest**: Cihaz telemetriyi ya MQTT ile broker'a publish eder (`telemetry/{deviceCode}`,
   `MqttConsumerService` dinler) ya da `POST /device-gateway/telemetry` ile HTTP'den yollar.
   **İki yol da** `deviceSecret` ile doğrulanır; MQTT'de ayrıca topic ve payload `deviceCode`'u
   eşleşmelidir. Payload fiziksel aralık + zaman penceresi doğrulamasından geçer.
2. **Kayıt**: `TelemetryService.save` → `telemetries` **Time Series** koleksiyonuna yazar
   (2 yıl retention, granularity `minutes`). Kayıt yalnızca `deviceId` taşır; hayvanla eşleme okuma
   anında `Assignment` pencereleri üzerinden yapılır. Aynı `(deviceId, timestamp)` ikinci kez yazılmaz
   (idempotent — HTTP retry / MQTT yeniden teslim güvenlidir).
3. **Alarm değerlendirme**: `AlarmEvaluationService` (asenkron, cihaz başına sıralı) telemetriyi alarm
   kurallarına göre değerlendirir. Kural önceliği **device → farm → partner → system** (ilk bulunan
   kazanır; 30 sn süreç-içi önbellek). Eşik aşımında `Alarm` açar; değer histerezis bandının dışına
   dönünce çözer. Cihaz + tip başına tek aktif alarm partial unique index ile garanti edilir.
4. **Webhook**: Cihaz bir partnera atanmışsa `WebhookDispatcherService` olayı partnerın
   webhook'larına HMAC imzalı POST eder. Olaylar: `alarm.created`, `alarm.resolved`,
   `device.online`, `device.offline`. Teslimat kalıcı retry (üstel bekleme) ve SSRF korumasıyla yapılır.
5. **Canlı yayın**: Paneller SSE ile dinler — bireysel: `GET /animals/:id/telemetry/stream`,
   partner: `GET /partners/devices/:id/telemetry/stream` (`TelemetryEventsService`, süreç-içi).
6. **Durum izleme**: `DeviceStatusMonitorService` — `SchedulerRegistry`'ye kayıtlı bir `setInterval`
   (`DEVICE_OFFLINE_CHECK_INTERVAL_MS`; `@Cron`/`@Interval` dekoratörü değil) `lastSeenAt`'e bakarak
   cihazı offline işaretler ve webhook tetikler. Eşik profil-duyarlıdır (efektif raporlama aralığının
   2 katı, en az `DEVICE_OFFLINE_GRACE_SEC`); geçiş atomiktir.

## 5. OTA (firmware güncelleme) akışı

1. Admin `POST /admin/firmware` ile binary yükler (`FirmwareStorageService`; dosya belleğe alınmadan
   diske akıtılır, opsiyonel `expectedSha256` doğrulanır).
2. Admin `POST /admin/firmware/:id/rollout` ile dağıtım kampanyası açar
   (`DeployFirmwareUseCase` — hedef cihaz seçimi, transaction'lı). `percentage` ile **kademeli**
   (deterministik kohort), `scheduledAt` ile **planlı** rollout desteklenir; planlı rollout'ları
   `RolloutSchedulerService` (her dakika) atomik üstlenerek başlatır.
3. Cihaz periyodik `POST /ota/check` çağırır → bekleyen güncelleme varsa indirme bilgisi döner.
4. Cihaz `GET /ota/firmware/:id/download` ile binary'yi çeker (`x-device-code` / `x-device-secret`
   başlıkları, `Range` destekli; yalnızca kendi aktif kaydının firmware'i), SHA-256'yı doğrular, kurar,
   `POST /ota/ack` ile sonucu (success/fail) bildirir → `FirmwareUpdateRecord` kapanır, rollout sayacı
   atomik artar.
5. Hata oranı eşiği aşılırsa rollout otomatik durdurulur (bekleyen kayıtlar iptal) ve aynı
   transaction'da **otomatik geri dönüş** kuyruğa alınır: yeni sürümü almış/denemiş cihazlara
   `rollbackFirmwareId`'ye (yoksa cihazın önceki sürümüne) dönen `isRollback` kayıtları açılır. Cihaz
   bunu normal bir güncelleme olarak alır (3–4. adımlar; cihaz sözleşmesi değişmez).
6. Admin rollout ilerlemesini `GET /admin/firmware/rollouts/:rolloutId` ile izler,
   gerekirse `POST .../cancel` ile iptal eder (yalnızca `pending` / `in_progress`; `{ rollback: true }`
   → iptal + geri dönüş).

## 6. Cihaz konfigürasyon modeli

- **ConfigProfile**: yeniden kullanılabilir çalışma şablonu (ölçüm periyodu vb.) — sadece şablondur.
- **Efektif config**: `DeviceRuntimeConfigService.getEffectiveConfig(device)` profil + cihaz
  override'larını birleştirir, `configHash` üretir.
- Cihaz `bootstrap`'ta (ilk açılış veya hash uyuşmazlığı) efektif config'i çeker; her telemetri
  yanıtında güncel `configHash` döner — hash değiştiyse cihaz yeniden bootstrap eder.

## 7. API yanıt sözleşmesi ve i18n

- Başarılı yanıt zarfı (`TransformInterceptor`): `{ success: true, message, data }` —
  `@ResponseMessage(MESSAGES...)` ile i18n anahtarı atanır, `@RawResponse()` zarfı atlar.
- Hata yanıtı: `AllExceptionsFilter` — i18n çevrilmiş mesaj.
- Dil: istemci her istekte `x-lang` header'ı yollar (`tr | en | az | es | ru`, backend ayrıca `de`).
- Frontend: `react-i18next`, namespace bazlı JSON'lar. Kurallar: [CLAUDE.md](../CLAUDE.md).

## 8. Transaction gerektiren işlemler

MongoDB **replica set zorunlu** (kurulum: `apps/api/README.md`). `runInTransaction()` kullanan yollar:

- Refresh token rotation (auth)
- Şifre sıfırlama: token tüketimi + parola + tüm refresh token'ların iptali (auth)
- Assignment oluşturma/bitirme
- Firmware rollout oluşturma / planlı rollout aktivasyonu / rollout iptali ve otomatik durdurma
  (firmware silme tek bir soft-delete güncellemesidir — transaction değil)
- Admin cihaz silme, admin user silme

## 9. Ortak altyapı (apps/api/src/common)

| Parça | Rol |
|-------|-----|
| `guards/` | `JwtAuthGuard`, `RolesGuard` (`@Roles`, `@MinAdminRole`), `ApiKeyGuard` |
| `interceptors/transform.interceptor.ts` | Standart yanıt zarfı + mesaj çevirisi |
| `filters` (`AllExceptionsFilter`) | Hata çevirisi + standart hata gövdesi |
| `messages.ts` | Tüm i18n mesaj anahtarları (`MESSAGES.*`) |
| `database/transaction.helper.ts` | `runInTransaction()` |
| `decorators/` | `@Public`, `@ResponseMessage`, `@RawResponse` |

## 10. Denetim (audit)

Admin controller'ları önemli mutasyonlarda `AuditLogsService` ile kim/ne/ne zaman kaydı düşer;
kayıtlar `GET /admin/audit-logs` ile listelenir (yalnızca admin paneli).


## 11. Tek instance varsayımları

Sistem birden fazla API instance'ı ile çalışacak şekilde **kısmen** hazırdır. Redis (veya eşdeğeri
paylaşımlı altyapı) henüz devrede değildir (`IS_REDIS_ENABLED=false`).

**Çoklu instance'ta güvenli olanlar** (DB seviyesinde atomik üstlenme / koşullu güncelleme):

| Bileşen | Mekanizma |
|---------|-----------|
| MQTT telemetri tüketimi | Paylaşımlı abonelik `$share/<MQTT_SHARED_GROUP>/telemetry/+` — mesaj tek instance'a gider |
| Telemetri kaydı | `(deviceId, timestamp)` tekrar kontrolü |
| Alarm açma/kapatma | Partial unique index + upsert / koşullu güncelleme → tek alarm, tek webhook |
| Offline monitörü | `status: online` koşullu atomik geçiş → tek `device.offline` |
| Planlı rollout aktivasyonu | Transaction içinde `status: pending` koşullu üstlenme |
| Webhook retry | Teslimat başına `lockedUntil` kilidi |

**Hâlâ tek instance varsayanlar** (yatay ölçeklemeden önce çözülmeli):

| Bileşen | Sorun | Çözüm yönü |
|---------|-------|------------|
| SSE canlı yayın (`TelemetryEventsService`) | Süreç-içi `Subject` — istemci yalnızca bağlı olduğu instance'a düşen okumaları görür | Redis pub/sub (veya MQTT'ye geri yayın) |
| Hız sınırlama (`ThrottlerModule`, `DeviceRateLimitGuard`) | Sayaçlar bellekte — sınır instance başına uygulanır | Paylaşımlı throttler deposu (Redis) |
| Firmware binary deposu | Yerel disk — instance'lar arasında paylaşılmaz, geçici konteynerde kaybolur | Ortak kalıcı volume veya nesne deposu (S3) |
| Alarm debounce sayaçları, kural/profil önbellekleri | Süreç-içi — instance'lar arasında en fazla 30–60 sn tutarsızlık | Kabul edilebilir; gerekirse paylaşımlı önbellek |
| Telemetri tekrar önbelleği | Süreç-içi; DB kontrolü asıl güvencedir (eşzamanlı iki instance'ta çok dar yarış penceresi) | Kabul edilebilir |

Ayrıca: `MQTT_CLIENT_ID` her instance için **benzersiz ve sabit** olmalıdır (kalıcı oturum); aynı id
iki instance'ta kullanılırsa broker birini düşürür.
