# Tickets Modülü

## Amaç

**Partner destek talepleri**: partner kullanıcıları sorun bildirir; admin paneli yanıtlar ve durum günceller.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Partners](../partners/README.md) | Talep `partnerId` ile oluşturulur |
| [Devices](../devices/README.md) | Opsiyonel `deviceId` referansı |
| [Admin](../admin/README.md) | `GET/PUT /admin/tickets` — tüm talepler |

## Veri Modeli

**Ticket** — `partnerId`, `subject`, `message`, `status`, `priority`, `deviceId?`, `adminResponse?`, `createdAt`

Durumlar: `open`, `in_progress`, `resolved`, `closed` (enum `@repo/types`)

## Akış

```mermaid
sequenceDiagram
  participant F as Partner
  participant TC as TicketsController
  participant AD as Admin

  F->>TC: POST /partners/tickets
  AD->>AD: GET /admin/tickets
  AD->>AD: PUT /admin/tickets/:id
  F->>TC: GET /partners/tickets
```

## Endpoint'ler — Partner Tarafı

Base: `/api/partners/tickets` — JWT + `AccountType.Company`

| Method | Path | Açıklama |
|--------|------|----------|
| `GET` | `/api/partners/tickets` | Partnerin talepleri |
| `POST` | `/api/partners/tickets` | Yeni talep |

### POST `/api/partners/tickets` — `CreateTicketDto`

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

- Partner yalnızca kendi `partnerId` taleplerini görür.
- Admin tüm talepleri listeler ve günceller.
