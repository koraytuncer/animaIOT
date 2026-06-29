# Tickets Modülü

## Amaç

**Firma destek talepleri**: firma kullanıcıları sorun bildirir; admin paneli yanıtlar ve durum günceller.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Firms](../firms/README.md) | Talep `firmaId` ile oluşturulur |
| [Devices](../devices/README.md) | Opsiyonel `deviceId` referansı |
| [Admin](../admin/README.md) | `GET/PUT /admin/tickets` — tüm talepler |

## Veri Modeli

**Ticket** — `firmaId`, `subject`, `message`, `status`, `priority`, `deviceId?`, `adminResponse?`, `createdAt`

Durumlar: `open`, `in_progress`, `resolved`, `closed` (enum `@repo/types`)

## Akış

```mermaid
sequenceDiagram
  participant F as Firma
  participant TC as TicketsController
  participant AD as Admin

  F->>TC: POST /firms/tickets
  AD->>AD: GET /admin/tickets
  AD->>AD: PUT /admin/tickets/:id
  F->>TC: GET /firms/tickets
```

## Endpoint'ler — Firma Tarafı

Base: `/api/firms/tickets` — JWT + `AccountType.Company`

| Method | Path | Açıklama |
|--------|------|----------|
| `GET` | `/api/firms/tickets` | Firmanın talepleri |
| `POST` | `/api/firms/tickets` | Yeni talep |

### POST `/api/firms/tickets` — `CreateTicketDto`

```json
{
  "subject": "string",
  "message": "string",
  "deviceId": "ObjectId?",
  "priority": "low|medium|high?"
}
```

## Endpoint'ler — Admin Tarafı

[Admin README](../admin/README.md#destek-talepleri)

| Method | Path | Açıklama |
|--------|------|----------|
| `GET` | `/api/admin/tickets` | Tüm talepler |
| `PUT` | `/api/admin/tickets/:id` | Durum / yanıt güncelle |

### PUT — `UpdateTicketDto`

`status`, `adminResponse`, `priority` (opsiyonel)

## İş Kuralları

- Firma yalnızca kendi `firmaId` taleplerini görür.
- Admin tüm talepleri listeler ve günceller.
