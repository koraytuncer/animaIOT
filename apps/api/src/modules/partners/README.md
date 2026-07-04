# Partners Modülü

## Amaç

IoT cihazlarını kullanan **partner (company)** hesaplarının girişi, profil onboarding'i ve kendi cihazlarını görüntülemesini yönetir. Partnerler **admin paneli** üzerinden oluşturulur (self-registration yoktur) ve doğrudan `active` başlar.

## Bağlı Modüller

| Modül                                   | İlişki                                                     |
| --------------------------------------- | ---------------------------------------------------------- |
| [Auth](../auth/README.md)               | Aynı `User` koleksiyonu; partner `accountType: company`    |
| [Admin](../admin/README.md)             | Partner onayı, cihaz atama, API key                        |
| [Devices](../devices/README.md)         | Cihaz kaynağı; partner `assignedToPartnerId` ile filtreler |
| [Tickets](../tickets/README.md)         | Partner destek talepleri `partners/tickets` altında        |
| [Assignments](../assignments/README.md) | Cihazın hangi hayvana takılı olduğu detayda                |

## Veri Modeli

**Partner** — `name`, `email`, `phone`, `contactName?`, `taxNumber?`, `taxOffice?`, `countryCode?`, `cityId?`, `districtId?`, `status` (pending/active/suspended), `apiKey`, `webhookSecret`, `deviceDefaults?`

> Lokasyon `cityId`/`districtId` (bireysel çiftlikle aynı `cities` taksonomisi); eski serbest metin `city` alanı deprecated.

## Akış

```mermaid
flowchart LR
  A[Admin partner oluşturur] --> D[status: active + company user]
  D --> OB[Partner giriş + onboarding]
  OB --> E[Admin cihaz atar]
  E --> F[Partner cihazları görür]
```

## Endpoint'ler

| Method | Path                        | Auth        | Rol     | Açıklama                                   |
| ------ | --------------------------- | ----------- | ------- | ------------------------------------------ |
| `POST` | `/api/admin/partners`       | JWT         | Admin   | Partner oluştur (yetkili + geçici şifre)   |
| `POST` | `/api/partners/login`       | Hayır       | —       | Partner girişi                             |
| `GET`  | `/api/partners/me`          | JWT         | Company | Partner profili                            |
| `PUT`  | `/api/partners/me/settings` | JWT         | Company | Ayarlar / onboarding (lokasyon doğrulanır) |
| `GET`  | `/api/partners/devices`     | JWT         | Company | Atanan cihaz listesi                       |
| `GET`  | `/api/partners/devices/:id` | JWT         | Company | Cihaz detayı + hayvan                      |
| `GET`  | `/api/v1/devices`           | `x-api-key` | —       | Entegrasyon (pull): atanan cihazlar        |
| `GET`  | `/api/v1/devices/:id`       | `x-api-key` | —       | Entegrasyon (pull): cihaz + telemetri      |
| `GET`  | `/api/v1/alarms`            | `x-api-key` | —       | Entegrasyon (pull): partnere ait alarmlar  |

### POST `/api/admin/partners`

**Body:** `{ name, contactFirstName, contactLastName, email, phone, password }`. Partner (`active`) + bağlı company `User` aynı transaction'da oluşturulur.

### POST `/api/partners/login`

**Body:** `{ email, password }` → `{ access_token, refresh_token, partner }` (`partnerId` claim içerir).

### GET `/api/partners/devices/:id`

Cihazın aktif [Assignment](../assignments/README.md) kaydı varsa bağlı hayvan bilgisi döner.

### Entegrasyon API (pull) — `/api/v1/*`

Partnerin sürü yönetim yazılımı, webhook (push) yerine/ek olarak veriyi **kendi istediği anda çekebilir**. Kimlik doğrulama JWT değil, partner panelinde görünen salt-okunur **API key** (`ak_...`) ile yapılır; `x-api-key` header'ında gönderilir. `ApiKeyGuard` partneri bulur (yalnızca `active` partnerlar), iş mantığı partner-scoped servislerle aynıdır (cihazlar `assignedToPartnerId` ile filtrelenir).

```bash
curl -H "x-api-key: ak_xxxxxxxx" http://localhost:3000/api/v1/devices
curl -H "x-api-key: ak_xxxxxxxx" http://localhost:3000/api/v1/devices/<deviceId>
curl -H "x-api-key: ak_xxxxxxxx" http://localhost:3000/api/v1/alarms
```

Geçersiz/eksik key → `401 invalidApiKey`. Push (webhook) tarafı için bkz. [Webhooks](../webhooks/README.md).

## İş Kuralları

- Pending partnerlar giriş yapabilir ancak operasyonel kısıtlar frontend'de uygulanabilir.
- Cihazlar yalnızca `assignedToPartnerId` eşleşen kayıtlar görünür.
- API key yenileme yalnızca [Admin](../admin/README.md) üzerinden.
- Entegrasyon API'si (`/api/v1/*`) apiKey ile çalışır; key sızarsa admin panelinden yenilenmelidir.
