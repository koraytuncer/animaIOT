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
| JWT + refresh token | Web/admin/mobile kullanıcıları ve partner girişi | `{ access_token, refresh_token, user }`; refresh **rotation + reuse detection** (`RefreshTokenService`), 401'de istemci sessiz refresh dener, başarısızsa logout |
| API Key | Partner sunucu-sunucu entegrasyonu | `ApiKeyGuard` — `/api/v1/*` uçları |
| Device secret | Cihazlar | `deviceCode + deviceSecret` body içinde; `DeviceAuthService.authenticate` (`/device-gateway/*`) |
| Public | Cihaz OTA, health, login/register | `@Public()` decorator |

## 4. Veri akışı — telemetriden ekrana

1. **Ingest**: Cihaz telemetriyi ya MQTT ile broker'a publish eder (`MqttConsumerService` dinler)
   ya da `POST /device-gateway/telemetry` ile HTTP'den yollar (deviceSecret doğrulamalı).
2. **Kayıt**: `TelemetryService.save` → `telemetries` **Time Series** koleksiyonuna yazar
   (2 yıl retention). Aktif `Assignment` varsa kayıt `animalId`/`farmId`'ye bağlanır.
3. **Alarm değerlendirme**: `AlarmEvaluationService` telemetriyi alarm kurallarına
   (system → farm → device scope önceliği) göre değerlendirir; eşik aşımında `Alarm` açar,
   normale dönünce çözer.
4. **Webhook**: Cihaz bir partnera atanmışsa `WebhookDispatcherService` olayı partnerın
   webhook'larına HMAC imzalı POST eder. Olaylar: `alarm.created`, `alarm.resolved`,
   `device.online`, `device.offline`.
5. **Canlı yayın**: Paneller SSE ile dinler — bireysel: `GET /animals/:id/telemetry/stream`,
   partner: `GET /partners/devices/:id/telemetry/stream` (`TelemetryEventsService`).
6. **Durum izleme**: `DeviceStatusMonitorService` (@nestjs/schedule) `lastSeenAt`'e bakarak
   cihazı online/offline işaretler ve webhook tetikler.

## 5. OTA (firmware güncelleme) akışı

1. Admin `POST /admin/firmware` ile binary yükler (`FirmwareStorageService`).
2. Admin `POST /admin/firmware/:id/rollout` ile dağıtım kampanyası açar
   (`DeployFirmwareUseCase` — hedef cihaz seçimi, transaction'lı).
3. Cihaz periyodik `POST /ota/check` çağırır → bekleyen güncelleme varsa indirme bilgisi döner.
4. Cihaz `GET /ota/firmware/:id/download` ile binary'yi çeker, kurar,
   `POST /ota/ack` ile sonucu (success/fail) bildirir → `FirmwareUpdateRecord` güncellenir.
5. Admin rollout ilerlemesini `GET /admin/firmware/rollouts/:rolloutId` ile izler,
   gerekirse `POST .../cancel` ile iptal eder.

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
- Assignment oluşturma/bitirme
- Firmware rollout oluşturma / firmware silme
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
