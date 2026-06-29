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

```
auth ─────────────► User (bireysel + admin girişi)
firms ────────────► Firma, Device (firma görünümü)
farms ────────────► Farm
animals ──────────► Animal, AnimalType
devices ──────────► Device (çiftlik görünümü)
assignments ──────► Assignment (Animal ↔ Device)
telemetry ────────► Telemetry (MQTT, HTTP yok)
ota ──────────────► Device, FirmwareVersion, FirmwareUpdateRecord
dashboard ────────► Farm, Animal, Device, Telemetry (özet)
cities ───────────► City (referans veri)
tickets ──────────► Ticket (firma tarafı)
admin ────────────► Tüm yönetim (firma, cihaz, firmware, profil, …)
```

## Modül Dokümantasyonları

| Modül | README | Rol |
|-------|--------|-----|
| Auth | [modules/auth/README.md](src/modules/auth/README.md) | Bireysel kullanıcı kayıt/giriş |
| Firms | [modules/firms/README.md](src/modules/firms/README.md) | Firma kayıt, giriş, cihaz görünümü |
| Farms | [modules/farms/README.md](src/modules/farms/README.md) | Çiftlik CRUD |
| Animals | [modules/animals/README.md](src/modules/animals/README.md) | Hayvan CRUD + taksonomi |
| Devices | [modules/devices/README.md](src/modules/devices/README.md) | Çiftlik cihaz CRUD |
| Assignments | [modules/assignments/README.md](src/modules/assignments/README.md) | Cihaz–hayvan eşleştirme |
| Telemetry | [modules/telemetry/README.md](src/modules/telemetry/README.md) | MQTT telemetri ingestion |
| OTA | [modules/ota/README.md](src/modules/ota/README.md) | Cihaz firmware güncelleme |
| Dashboard | [modules/dashboard/README.md](src/modules/dashboard/README.md) | Özet istatistikler |
| Cities | [modules/cities/README.md](src/modules/cities/README.md) | İl/ilçe referans verisi |
| Tickets | [modules/tickets/README.md](src/modules/tickets/README.md) | Destek talepleri (firma) |
| Admin | [modules/admin/README.md](src/modules/admin/README.md) | Sistem yönetimi |

## Ortak Altyapı

- `common/guards` — JWT, rol kontrolü (`AccountType.Admin`, `AccountType.Company`)
- `common/messages.ts` — i18n mesaj anahtarları
- `common/interceptors/transform.interceptor.ts` — standart response zarfı
- `migrations/` — MongoDB veri migrasyonları
