# AnimaIOT API

NestJS tabanlı backend. Tüm HTTP endpoint'leri `/api` prefix'i altındadır.

## Genel Kurallar

| Konu | Açıklama |
|------|----------|
| Base URL | `http://localhost:3000/api` (geliştirme) |
| Kimlik doğrulama | `Authorization: Bearer <JWT>` |
| Dil | `x-lang: tr \| en \| az \| es \| ru` (varsayılan: `tr`) |
| Başarılı yanıt | `{ success: true, message: string, data: T }` |
| Hata yanıtı | `AllExceptionsFilter` — i18n çevrilmiş mesaj |

## Modül Haritası

Domain modülleri; admin paneli endpoint'leri ilgili modülde `controllers/admin-*.controller.ts` olarak tanımlıdır (`/api/admin/...`).

```
auth ───────────────► User (bireysel + admin girişi)
users ──────────────► Admin kullanıcı CRUD          @Controller('admin/users')
firms ──────────────► Firma + admin firma yönetimi  @Controller('admin/firms')
farms ──────────────► Farm
animals ────────────► Animal, AnimalType
devices ────────────► Device, DeviceGroup           @Controller('admin/devices')
config-profiles ────► ConfigProfile şablonları      @Controller('admin/config-profiles')
firmware ───────────► Firmware, Rollout           @Controller('admin/firmware')
ota ────────────────► Cihaz OTA check/download
assignments ────────► Assignment (Animal ↔ Device)
telemetry ──────────► Telemetry (MQTT)
dashboard ──────────► Özet istatistikler
cities ─────────────► City (referans veri)
tickets ────────────► Ticket                        @Controller('admin/tickets')
audit-logs ─────────► Denetim kayıtları             @Controller('admin/audit-logs')
webhooks ───────────► Outbound webhook              @Controller('admin/webhooks')
system-settings ────► Sistem + SMTP ayarları        @Controller('admin/settings')
iot-gateways ───────► LoRa/MQTT gateway             @Controller('admin/gateways')
alarm-rules ────────► Alarm esikleri                @Controller('admin/alarm-rules')
```

## Mimari Prensipler

| Konu | Karar |
|------|-------|
| God module yok | Her domain kendi modülünde |
| Admin route'ları | Aynı modülde `controllers/admin-*.controller.ts` |
| Modül klasör yapısı | Karmaşıklığa göre — [modules/README.md](src/modules/README.md) |
| Use case | Sadece orkestrasyon (ör. `DeployFirmwareUseCase`) |
| Repository | Yok — Mongoose + Service yeterli |
| RBAC modülü | Yok — `auth` + `users` yeterli (Admin/Firma) |
| DeviceConfigService | `devices` domain'inde (profil sadece şablon) |

## Modül Dokümantasyonları

Modül klasör yapısı ve yeni modül kuralları: **[src/modules/README.md](src/modules/README.md)**

| Modül | README | Rol |
|-------|--------|-----|
| Auth | [modules/auth/README.md](src/modules/auth/README.md) | Bireysel kullanıcı kayıt/giriş |
| Firms | [modules/firms/README.md](src/modules/firms/README.md) | Firma kayıt, giriş, admin firma yönetimi |
| Farms | [modules/farms/README.md](src/modules/farms/README.md) | Çiftlik CRUD |
| Animals | [modules/animals/README.md](src/modules/animals/README.md) | Hayvan CRUD + taksonomi |
| Devices | [modules/devices/README.md](src/modules/devices/README.md) | Cihaz CRUD + admin cihaz yönetimi |
| Assignments | [modules/assignments/README.md](src/modules/assignments/README.md) | Cihaz–hayvan eşleştirme |
| Telemetry | [modules/telemetry/README.md](src/modules/telemetry/README.md) | MQTT telemetri ingestion |
| OTA | [modules/ota/README.md](src/modules/ota/README.md) | Cihaz firmware güncelleme |
| Dashboard | [modules/dashboard/README.md](src/modules/dashboard/README.md) | Özet istatistikler |
| Cities | [modules/cities/README.md](src/modules/cities/README.md) | İl/ilçe referans verisi |
| Tickets | [modules/tickets/README.md](src/modules/tickets/README.md) | Destek talepleri |

## Ortak Altyapı

- `common/guards` — JWT, rol kontrolü (`AccountType.Admin`, `AccountType.Company`)
- `common/messages.ts` — i18n mesaj anahtarları
- `common/interceptors/transform.interceptor.ts` — standart response zarfı
- `migrations/` — MongoDB veri migrasyonları
