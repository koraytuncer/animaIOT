# Devices Modülü

## Amaç

**Çiftlik kullanıcısı** perspektifinden cihaz kaydı ve yönetimi. Admin tarafındaki envanter/cihaz yaşam döngüsü [Admin modülünde](../admin/README.md) yönetilir.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Farms](../farms/README.md) | `farmId` — cihaz çiftliğe bağlı |
| [Admin](../admin/README.md) | Cihaz oluşturma, firma atama, config, firmware |
| [Assignments](../assignments/README.md) | Cihaz hayvana takılır |
| [OTA](../ota/README.md) | `deviceCode` ile firmware kontrolü |
| [Telemetry](../telemetry/README.md) | MQTT ile veri alımı |
| ConfigProfile | Admin üzerinden profil atama (`configSource`) |

## Veri Modeli (özet)

**Device** — `deviceCode`, `farmId?`, `assignedToFirmId?`, `status`, `hardwareType`, `bootloaderVersion`, `currentFirmwareVersion`, `updatePolicy`, `updateChannel`, `configSource`, runtime config (`mqtt`, `payload`, `retry`, `timeoutSec`)

## Akış

```mermaid
flowchart LR
  AD[Admin cihaz oluşturur] --> AS[Admin firmaya atar]
  AS --> FU[Firma görür]
  FU2[Çiftlik kullanıcısı] --> CR[POST /devices farmId]
  CR --> ASG[Assignment ile hayvana tak]
```

## Endpoint'ler

JWT zorunlu (bireysel kullanıcı).

| Method | Path | Açıklama |
|--------|------|----------|
| `GET` | `/api/devices?farmId=` | Liste |
| `GET` | `/api/devices/:id` | Detay |
| `POST` | `/api/devices` | Oluştur |
| `PUT` | `/api/devices/:id` | Güncelle |
| `DELETE` | `/api/devices/:id` | Sil |

### POST `/api/devices` — `CreateDeviceDto`

```json
{
  "farmId": "ObjectId",
  "deviceCode": "string",
  "firmwareVersion": "string?",
  "status": "active|inactive|..."
}
```

### PUT `/api/devices/:id` — `UpdateDeviceDto`

`farmId`, `firmwareVersion`, `status` (opsiyonel)

## Admin vs Web

| İşlem | Endpoint |
|-------|----------|
| Envanter, config, OTA politikası | `/api/admin/devices/*` |
| Çiftlik CRUD | `/api/devices/*` |

Detay: [Admin README](../admin/README.md)

## İş Kuralları

- `deviceCode` benzersiz.
- `updatePolicy`: `disabled`, `manual`, `ota`, `force_ota` — [OTA](../ota/README.md) eligibility.
- `configSource`: `profile` \| `snapshot` \| `manual`
