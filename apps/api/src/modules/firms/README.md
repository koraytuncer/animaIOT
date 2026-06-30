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

### POST `/api/admin/firms`

**Body:** `{ name, contactFirstName, contactLastName, email, phone, password }`. Firma (`active`) + bağlı company `User` aynı transaction'da oluşturulur.

### POST `/api/firms/login`

**Body:** `{ email, password }` → `{ access_token, refresh_token, firma }` (`firmaId` claim içerir).

### GET `/api/firms/devices/:id`

Cihazın aktif [Assignment](../assignments/README.md) kaydı varsa bağlı hayvan bilgisi döner.

## İş Kuralları

- Pending firmalar giriş yapabilir ancak operasyonel kısıtlar frontend'de uygulanabilir.
- Cihazlar yalnızca `assignedToFirmId` eşleşen kayıtlar görünür.
- API key yenileme yalnızca [Admin](../admin/README.md) üzerinden.
