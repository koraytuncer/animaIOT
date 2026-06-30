# Firms Modülü

## Amaç

IoT cihazlarını kullanan **firma (company)** hesaplarının kaydı, girişi ve kendi cihazlarını görüntülemesini yönetir. Admin onayı sonrası aktif olur.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Auth](../auth/README.md) | Aynı `User` koleksiyonu; firma `accountType: company` |
| [Admin](../admin/README.md) | Firma onayı, cihaz atama, API key |
| [Devices](../devices/README.md) | Cihaz kaynağı; firma `assignedToFirmId` ile filtreler |
| [Tickets](../tickets/README.md) | Firma destek talepleri `firms/tickets` altında |
| [Assignments](../assignments/README.md) | Cihazın hangi hayvana takılı olduğu detayda |

## Veri Modeli

**Firma** — `name`, `email`, `status` (pending/active/suspended), `apiKey`, `webhookSecret`, `deviceDefaults?`

## Akış

```mermaid
flowchart LR
  A[Firma kayıt] --> B[status: pending]
  B --> C[Admin onay]
  C --> D[status: active]
  D --> E[Admin cihaz atar]
  E --> F[Firma cihazları görür]
```

## Endpoint'ler

| Method | Path | Auth | Rol | Açıklama |
|--------|------|------|-----|----------|
| `POST` | `/api/firms/register` | Hayır | — | Firma kaydı |
| `POST` | `/api/firms/login` | Hayır | — | Firma girişi |
| `GET` | `/api/firms/me` | JWT | Company | Firma profili |
| `PUT` | `/api/firms/me/settings` | JWT | Company | Ayarlar |
| `GET` | `/api/firms/devices` | JWT | Company | Atanan cihaz listesi |
| `GET` | `/api/firms/devices/:id` | JWT | Company | Cihaz detayı + hayvan |

### POST `/api/firms/register`

Firma + ilk kullanıcı oluşturur. Varsayılan `status: pending`.

### POST `/api/firms/login`

**Body:** `{ email, password }` → `{ access_token, refresh_token, user }` (`firmaId` claim içerir).

### GET `/api/firms/devices/:id`

Cihazın aktif [Assignment](../assignments/README.md) kaydı varsa bağlı hayvan bilgisi döner.

## İş Kuralları

- Pending firmalar giriş yapabilir ancak operasyonel kısıtlar frontend'de uygulanabilir.
- Cihazlar yalnızca `assignedToFirmId` eşleşen kayıtlar görünür.
- API key yenileme yalnızca [Admin](../admin/README.md) üzerinden.
