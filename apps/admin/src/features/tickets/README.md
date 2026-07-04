# Tickets Feature

## Amaç

Partnerlardan gelen **destek taleplerini** listeleme ve yanıtlama (admin tarafı).

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Partners](../partners/README.md) | Talep `partnerId` ile ilişkili |
| [API Tickets](../../../../api/src/modules/tickets/README.md) | Partner oluşturur; admin günceller |
| [API Tickets](../../../../api/src/modules/tickets/README.md) | `/admin/tickets` |

## Route'lar

| Path | Container |
|------|-----------|
| `/tickets` | `TicketsContainer` |
| `/tickets/:id` | `TicketDetailContainer` |

## Klasör Yapısı

```
tickets/
├── containers/TicketsContainer.tsx, TicketDetailContainer.tsx
├── components/
│   ├── TicketColumns.tsx
│   ├── TicketStatusBadge.tsx, TicketPriorityBadge.tsx
├── hooks/useTickets.ts
├── services/ticketsService.ts
├── schemas/ticketSchema.ts
└── types/ticketTypes.ts
```

## Akış

```mermaid
flowchart LR
  F[Partner POST /partners/tickets] --> L[TicketsContainer]
  L --> D[TicketDetailContainer]
  D --> U[PUT status + adminResponse]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getAll` | `GET` | `/api/admin/tickets` |
| `update` | `PUT` | `/api/admin/tickets/:id` |

**Update body (`TicketRespondInput`):** `status`, `adminResponse`, `priority?`

## Ana Bileşenler

- **TicketsContainer** — filtreli tablo, öncelik/durum badge
- **TicketDetailContainer** — mesaj geçmişi, yanıt formu

## İş Kuralları

- Liste tüm partnerların taleplerini içerir.
- Durum geçişleri backend enum'una uygun (`open`, `in_progress`, `resolved`, `closed`).
