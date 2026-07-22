# Webhooks Modülü — `/admin/webhooks`

> Kod: `apps/api/src/modules/webhooks/` · Şemalar: `webhooks`, `webhookdeliveries` ([database-schema.md](../database-schema.md))

Partner bazlı **outbound webhook** abonelikleri: sistemdeki olaylar partnerın verdiği URL'e
HMAC imzalı POST edilir. Yönetim admin panelindedir ("Entegrasyonlar" sayfası).

## Olaylar

| Event | Tetikleyen |
|-------|-----------|
| `alarm.created` | `AlarmEvaluationService` — yeni alarm açıldığında |
| `alarm.resolved` | `AlarmEvaluationService` — alarm normale döndüğünde |
| `device.online` | `DeviceAuthService` — offline cihaz tekrar bağlandığında |
| `device.offline` | `DeviceStatusMonitorService` — `lastSeenAt` eşiği aşıldığında |

Olaylar yalnızca **partnera atanmış** cihazlar için gönderilir (`dispatchToPartner`).

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/admin/webhooks` | Admin | Webhook abonelikleri |
| GET | `/admin/webhooks/:id` | Admin | Abonelik detayı |
| POST | `/admin/webhooks` | Admin | Abonelik oluşturur (`url`, `events[]`, partner) |
| PUT | `/admin/webhooks/:id` | Admin | Abonelik günceller |
| DELETE | `/admin/webhooks/:id` | Admin | Abonelik siler (soft delete) |
| GET | `/admin/webhooks/:id/deliveries` | Admin | Teslimat geçmişi (`webhookdeliveries`) |
| POST | `/admin/webhooks/:id/test` | Admin | Test olayı gönderir |

## İmza doğrulama (partner tarafı)

- Her istek partnerın **webhook secret**'ı (`whsec_...`) ile HMAC imzalanır; secret partner
  modelinde tutulur ve `PUT /partners/me/settings` ile yönetilir.
- Lokal test: `npm run sim -- webhook-listen <whsec_...>` — imzayı doğrulayan dinleyici
  ([simulator](../panels/simulator.md)).

## Teslimat

- Her deneme `webhookdeliveries` koleksiyonuna loglanır (status, yanıt kodu, payload).
- `WebhookDispatcherService` gönderimi asenkron yapar; hata alarm/telemetri akışını bloklamaz.
