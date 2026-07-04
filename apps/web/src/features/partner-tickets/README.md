# Partner Tickets Feature

## Amaç

Partner kullanıcılarının **destek talebi** oluşturması ve mevcut talepleri görüntülemesi.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Partner Devices](../partner-devices/README.md) | Opsiyonel `deviceId`, detaydan yönlendirme |
| [API Tickets](../../../../api/src/modules/tickets/README.md) | `POST/GET /partners/tickets` |
| [Admin Tickets](../../../admin/src/features/tickets/README.md) | Admin yanıt tarafı |

## Route

| Path | Container |
|------|-----------|
| `/partner/tickets` | `PartnerTicketsContainer` |

## Klasör Yapısı

```
partner-tickets/
├── containers/PartnerTicketsContainer.tsx
├── components/CreateTicketDialog.tsx, TicketStatusBadge.tsx
├── hooks/usePartnerTickets.ts
├── services/partnerTicketsService.ts
├── schemas/ticketSchema.ts
└── types/ticketTypes.ts
```

## Akış

```mermaid
sequenceDiagram
  participant DD as PartnerDeviceDetail
  participant TC as PartnerTicketsContainer
  participant API as POST /partners/tickets

  DD->>TC: navigate state deviceId
  TC->>TC: CreateTicketDialog açılır
  TC->>API: subject, message, deviceId?, priority?
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getAll` | `GET` | `/api/partners/tickets` |
| `create` | `POST` | `/api/partners/tickets` |

**Create body (`CreateTicketInput`):** `subject`, `message`, `deviceId?`, `priority?`

## Ana Bileşenler

- **PartnerTicketsContainer** — kart listesi + yeni talep butonu
- **CreateTicketDialog** — cihaz dropdown (`usePartnerDevices`)
- **TicketStatusBadge** — durum göstergesi

## İş Kuralları

- `location.state.deviceId` ile cihaz detayından gelince dialog otomatik açılır.
- Admin yanıtı bu ekranda read-only gösterilir.
- i18n: `tickets` namespace
