# Integrations Feature

## Amaç

**Webhook entegrasyonları**: dış sistemlere olay bildirimi URL'leri, teslimat geçmişi ve test isteği.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Partners](../partners/README.md) | Partner `webhookUrl` ayrı alan (partner bazlı) |
| [API Modül Haritası](../../../../api/README.md) | `/admin/webhooks` |

## Route'lar

| Path | Container |
|------|-----------|
| `/integrations` | `IntegrationsContainer` |
| `/integrations/:id` | `IntegrationDetailContainer` |

Sidebar: "Entegrasyonlar"

## Klasör Yapısı

```
integrations/
├── containers/IntegrationsContainer.tsx, IntegrationDetailContainer.tsx
├── components/WebhookColumns.tsx, WebhookFormSheet.tsx
├── hooks/useIntegrations.ts
├── services/integrationsService.ts
├── schemas/integrationSchema.ts
└── types/integrationTypes.ts
```

## Akış

```mermaid
flowchart TD
  L[IntegrationsContainer] --> C[WebhookFormSheet create/edit]
  L --> D[IntegrationDetailContainer]
  D --> DEL[Teslimat geçmişi tablosu]
  D --> T[POST test webhook]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getAll` | `GET` | `/api/admin/webhooks` |
| `getById` | `GET` | `/api/admin/webhooks/:id` |
| `create` | `POST` | `/api/admin/webhooks` |
| `update` | `PUT` | `/api/admin/webhooks/:id` |
| `remove` | `DELETE` | `/api/admin/webhooks/:id` |
| `getDeliveries` | `GET` | `/api/admin/webhooks/:id/deliveries` |
| `testWebhook` | `POST` | `/api/admin/webhooks/:id/test` |

## Ana Bileşenler

- **IntegrationsContainer** — webhook listesi CRUD
- **IntegrationDetailContainer** — detay + delivery log + test butonu
- **WebhookFormSheet** — URL, event tipleri, secret vb.

## İş Kuralları

- Test isteği gerçek endpoint'e örnek payload gönderir.
- Delivery kayıtları retry durumunu gösterir.
