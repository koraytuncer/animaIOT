# API Referansı — Genel Kurallar

> Kod konumu: `apps/api/src/modules/<modül>/`. Bu klasördeki her dosya bir modülü belgeler.

## Temel bilgiler

| Konu | Değer |
|------|-------|
| Base URL | `http://localhost:3000/api` (dev) — tüm path'ler `/api` prefix'lidir |
| Auth | `Authorization: Bearer <access_token>`; yenileme `POST /auth/refresh` (opaque refresh token, rotation) |
| Dil | `x-lang: tr \| en \| az \| es \| ru` (varsayılan `tr`) |
| Başarılı yanıt | `{ success: true, message: string, data: T }` |
| Hata yanıtı | `AllExceptionsFilter` — i18n çevrilmiş mesaj, uygun HTTP status |

## Auth sütunu gösterimi

Bu klasördeki endpoint tablolarında kullanılan kısaltmalar:

| Etiket | Anlamı |
|--------|--------|
| Public | Kimlik doğrulama yok (`@Public()`) |
| JWT | Giriş yapmış kullanıcı (bireysel/partner — controller bağlamına göre) |
| Admin | JWT + `@Roles(AccountType.Admin)` — admin paneli kullanıcısı |
| Admin (superadmin) / (admin+) | Ek `@MinAdminRole(...)` şartı |
| API Key | `ApiKeyGuard` — partner sunucu-sunucu entegrasyonu (`/v1/*`) |
| Device | `deviceCode + deviceSecret` body doğrulaması (`DeviceAuthService`) |

## Modül dizini

| Modül | Base route(lar) | Alan |
|-------|------------------|------|
| [auth](auth.md) | `/auth` | Bireysel + admin kayıt/giriş, token yaşam döngüsü |
| [users](users.md) | `/admin/users` | Admin kullanıcı CRUD |
| [partners](partners.md) | `/partners`, `/admin/partners`, `/v1` | Partner girişi, admin partner yönetimi, API key entegrasyonu |
| [farms](farms.md) | `/farms` | Çiftlik CRUD (bireysel) |
| [animals](animals.md) | `/animals` | Hayvan CRUD, taksonomi, geçmiş, canlı telemetri (SSE) |
| [devices](devices.md) | `/devices`, `/admin/devices` | Cihaz CRUD, claim, admin filo yönetimi |
| [assignments](assignments.md) | `/assignments` | Cihaz ↔ hayvan eşleştirme |
| [telemetry](telemetry.md) | — (MQTT) | Telemetri ingestion + SSE yayın altyapısı |
| [device-gateway](device-gateway.md) | `/device-gateway` | Cihaz sözleşmesi: bootstrap + HTTP telemetri |
| [ota](ota.md) | `/ota` | Cihaz tarafı firmware check/download/ack |
| [firmware](firmware.md) | `/admin/firmware` | Firmware kataloğu + rollout kampanyaları |
| [config-profiles](config-profiles.md) | `/admin/config-profiles` | Cihaz config şablonları |
| [alarms](alarms.md) | `/alarms`, `/partners/alarms`, `/admin/alarms` | Eşik aşımı olayları |
| [alarm-rules](alarm-rules.md) | `/partners/alarm-rules`, `/admin/alarm-rules` | Alarm eşik tanımları |
| [dashboard](dashboard.md) | `/dashboard` | Özet istatistikler |
| [cities](cities.md) | `/cities` | İl/ilçe referans verisi |
| [tickets](tickets.md) | `/partners/tickets`, `/admin/tickets` | Destek talepleri |
| [audit-logs](audit-logs.md) | `/admin/audit-logs` | Denetim kayıtları |
| [webhooks](webhooks.md) | `/admin/webhooks` | Partner webhook abonelikleri + teslimat logları |
| [system-settings](system-settings.md) | `/admin/settings` | Sistem + SMTP ayarları |
| [iot-gateways](iot-gateways.md) | `/admin/gateways` | LoRa/MQTT gateway envanteri |
| [health](health.md) | `/health` | Liveness / readiness / info |

## Ortak davranışlar

- **Rate limit**: global `@nestjs/throttler`; cihaz uçlarında özel limit (`device-gateway`: 600 istek/dk).
- **ObjectId doğrulama**: `ParseObjectIdPipe` — geçersiz id 400 döner.
- **Soft delete**: users, partners, farms, animals, devices, config-profiles, firmware, gateways,
  webhooks koleksiyonlarında (`deletedAt`); listeler silinmişleri getirmez.
- **Audit**: admin mutasyonları `AuditLogsService`'e kayıt düşer.
