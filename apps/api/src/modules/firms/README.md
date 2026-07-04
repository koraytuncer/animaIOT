# Firms Modülü

## Amaç

IoT cihazlarını kullanan **firma (company)** hesaplarının girişi, profil onboarding'i ve kendi cihazlarını görüntülemesini yönetir. Firmalar **admin paneli** üzerinden oluşturulur (self-registration yoktur) ve doğrudan `active` başlar.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Auth](../auth/README.md) | Aynı `User` koleksiyonu; firma `accountType: company` |
| [Admin](../admin/README.md) | Firma onayı, cihaz atama, API key |
| [Devices](../devices/README.md) | Cihaz kaynağı; firma `assignedToFirmId` ile filtreler |
| [Tickets](../tickets/README.md) | Firma destek talepleri `firms/tickets` altında |
| [Assignments](../assignments/README.md) | Cihazın hangi hayvana takılı olduğu detayda |

## Veri Modeli

**Firma** — `name`, `email`, `phone`, `contactName?`, `taxNumber?`, `taxOffice?`, `countryCode?`, `cityId?`, `districtId?`, `status` (pending/active/suspended), `apiKey`, `webhookSecret`, `deviceDefaults?`

> Lokasyon `cityId`/`districtId` (bireysel çiftlikle aynı `cities` taksonomisi); eski serbest metin `city` alanı deprecated.

## Akış

```mermaid
flowchart LR
  A[Admin firma oluşturur] --> D[status: active + company user]
  D --> OB[Firma giriş + onboarding]
  OB --> E[Admin cihaz atar]
  E --> F[Firma cihazları görür]
```

## Endpoint'ler

| Method | Path | Auth | Rol | Açıklama |
|--------|------|------|-----|----------|
| `POST` | `/api/admin/firms` | JWT | Admin | Firma oluştur (yetkili + geçici şifre) |
| `POST` | `/api/firms/login` | Hayır | — | Firma girişi |
| `GET` | `/api/firms/me` | JWT | Company | Firma profili |
| `PUT` | `/api/firms/me/settings` | JWT | Company | Ayarlar / onboarding (lokasyon doğrulanır) |
| `GET` | `/api/firms/devices` | JWT | Company | Atanan cihaz listesi |
| `GET` | `/api/firms/devices/:id` | JWT | Company | Cihaz detayı + hayvan |
| `GET` | `/api/v1/devices` | `x-api-key` | — | Entegrasyon (pull): atanan cihazlar |
| `GET` | `/api/v1/devices/:id` | `x-api-key` | — | Entegrasyon (pull): cihaz + telemetri |
| `GET` | `/api/v1/alarms` | `x-api-key` | — | Entegrasyon (pull): firmaya ait alarmlar |

### POST `/api/admin/firms`

**Body:** `{ name, contactFirstName, contactLastName, email, phone, password }`. Firma (`active`) + bağlı company `User` aynı transaction'da oluşturulur.

### POST `/api/firms/login`

**Body:** `{ email, password }` → `{ access_token, refresh_token, firma }` (`firmaId` claim içerir).

### GET `/api/firms/devices/:id`

Cihazın aktif [Assignment](../assignments/README.md) kaydı varsa bağlı hayvan bilgisi döner.

### Entegrasyon API (pull) — `/api/v1/*`

Firmanın sürü yönetim yazılımı, webhook (push) yerine/ek olarak veriyi **kendi istediği anda çekebilir**. Kimlik doğrulama JWT değil, firma panelinde görünen salt-okunur **API key** (`ak_...`) ile yapılır; `x-api-key` header'ında gönderilir. `ApiKeyGuard` firmayı bulur (yalnızca `active` firmalar), iş mantığı firma-scoped servislerle aynıdır (cihazlar `assignedToFirmId` ile filtrelenir).

```bash
curl -H "x-api-key: ak_xxxxxxxx" http://localhost:3000/api/v1/devices
curl -H "x-api-key: ak_xxxxxxxx" http://localhost:3000/api/v1/devices/<deviceId>
curl -H "x-api-key: ak_xxxxxxxx" http://localhost:3000/api/v1/alarms
```

Geçersiz/eksik key → `401 invalidApiKey`. Push (webhook) tarafı için bkz. [Webhooks](../webhooks/README.md).

## İş Kuralları

- Pending firmalar giriş yapabilir ancak operasyonel kısıtlar frontend'de uygulanabilir.
- Cihazlar yalnızca `assignedToFirmId` eşleşen kayıtlar görünür.
- API key yenileme yalnızca [Admin](../admin/README.md) üzerinden.
- Entegrasyon API'si (`/api/v1/*`) apiKey ile çalışır; key sızarsa admin panelinden yenilenmelidir.
