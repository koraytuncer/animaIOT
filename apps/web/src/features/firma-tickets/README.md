# Firma Tickets Feature

## Amaç

Firma kullanıcılarının **destek talebi** oluşturması ve mevcut talepleri görüntülemesi.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Firma Devices](../firma-devices/README.md) | Opsiyonel `deviceId`, detaydan yönlendirme |
| [API Tickets](../../../../api/src/modules/tickets/README.md) | `POST/GET /firms/tickets` |
| [Admin Tickets](../../../admin/src/features/tickets/README.md) | Admin yanıt tarafı |

## Route

| Path | Container |
|------|-----------|
| `/firma/tickets` | `FirmaTicketsContainer` |

## Klasör Yapısı

```
firma-tickets/
├── containers/FirmaTicketsContainer.tsx
├── components/CreateTicketDialog.tsx, TicketStatusBadge.tsx
├── hooks/useFirmaTickets.ts
├── services/firmaTicketsService.ts
├── schemas/ticketSchema.ts
└── types/ticketTypes.ts
```

## Akış

```mermaid
sequenceDiagram
  participant DD as FirmaDeviceDetail
  participant TC as FirmaTicketsContainer
  participant API as POST /firms/tickets

  DD->>TC: navigate state deviceId
  TC->>TC: CreateTicketDialog açılır
  TC->>API: subject, message, deviceId?, priority?
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getAll` | `GET` | `/api/firms/tickets` |
| `create` | `POST` | `/api/firms/tickets` |

**Create body (`CreateTicketInput`):** `subject`, `message`, `deviceId?`, `priority?`

## Ana Bileşenler

- **FirmaTicketsContainer** — kart listesi + yeni talep butonu
- **CreateTicketDialog** — cihaz dropdown (`useFirmaDevices`)
- **TicketStatusBadge** — durum göstergesi

## İş Kuralları

- `location.state.deviceId` ile cihaz detayından gelince dialog otomatik açılır.
- Admin yanıtı bu ekranda read-only gösterilir.
- i18n: `tickets` namespace
