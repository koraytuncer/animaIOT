# Devices Modülü — `/devices`, `/admin/devices`

> Kod: `apps/api/src/modules/devices/` · Şema: `devices` ([database-schema.md](../database-schema.md))

Cihaz kütüğü. İki yüz: bireysel kullanıcı (kendi cihazları) ve admin (tüm filo).
Cihazın kendisinin konuştuğu uçlar burada değil, [device-gateway](device-gateway.md) ve [ota](ota.md)'dadır.

## 1. Bireysel kullanıcı — `/devices`

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/devices?farmId=` | JWT | Kullanıcının cihazları |
| GET | `/devices/:id` | JWT | Cihaz detayı |
| POST | `/devices/claim` | JWT | Cihaz sahiplenme (deviceCode + doğrulama) → cihaz kullanıcının çiftliğine bağlanır |
| POST | `/devices` | JWT | Cihaz oluşturur |
| PUT | `/devices/:id` | JWT | Cihaz günceller |
| DELETE | `/devices/:id` | JWT | Cihaz siler (soft delete) |

## 2. Admin — `/admin/devices`

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/admin/devices` | Admin | Tüm cihaz filosu |
| POST | `/admin/devices` | Admin | Tek cihaz oluşturur |
| POST | `/admin/devices/bulk` | Admin | Toplu cihaz üretimi (simülatör provision bunu kullanır) |
| PUT | `/admin/devices/bulk-config` | Admin | Toplu config/profil atama |
| GET | `/admin/devices/:id` | Admin | Cihaz detayı |
| PUT | `/admin/devices/:id` | Admin | Cihaz günceller |
| DELETE | `/admin/devices/bulk` | Admin (admin+) | Toplu silme (**transaction**) |
| DELETE | `/admin/devices/:id` | Admin (admin+) | Cihaz silme (**transaction**, soft delete) |
| PUT | `/admin/devices/:id/config` | Admin | Cihaza config/profil atar (efektif config değişir → cihaz yeni `configHash` görür) |
| POST | `/admin/devices/:id/firmware` | Admin | Cihaza hedef firmware atar (tekil OTA) |
| POST | `/admin/devices/:id/unassign` | Admin | Cihazın partner/farm atamasını kaldırır |

## Modül içi servisler

| Servis | Rol |
|--------|-----|
| `DeviceAuthService` | `deviceCode + deviceSecret` doğrulama, `syncReportedState`, `device.online` webhook tetikleme |
| `DeviceRuntimeConfigService` | Profil + override birleştirme, `configHash` üretimi |
| `DeviceStatusMonitorService` | Zamanlanmış online/offline izleme (`lastSeenAt`), `device.offline` webhook |

## İş kuralları

- Device hem `farmId` (bireysel) hem `assignedToPartnerId` (partner) taşıyabilir — iki sahiplik yolu.
- Silme işlemleri transaction içinde: bağlı assignment/telemetri ilişkileri tutarlı kapanır.
- `deviceSecret` yalnızca cihaz sözleşmesinde kullanılır; panellere dönmez.
