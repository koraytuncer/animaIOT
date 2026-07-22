# Admin Paneli — `apps/admin`

Sistem yönetim paneli. Tüm `/api/admin/*` uçlarını tüketir. Kullanıcılar `accountType=admin`
hesaplarıdır; yetkiler rol hiyerarşisine göre daralır: `superadmin > admin > support > observer`.

## Teknoloji

Web paneli ile aynı stack: React 19 + Vite, React Router v7, React Query + Zustand,
RHF + Zod v4, shadcn/ui + Tailwind v4, Lucide. **i18n sabit `tr`** (çok dilli değildir).
HTTP: `src/lib/http.ts` (admin varyantı) — 401'de sessiz refresh.

## Rotalar ve sayfalar

| Rota | Sayfa | Tükettiği API |
|------|-------|----------------|
| `/login` | Admin girişi | [auth](../api/auth.md) |
| `/` | Dashboard | admin liste uçları (özet) |
| `/partners`, `/partners/:id` | Partner yönetimi: oluşturma, onay, API key, cihaz atama | [partners](../api/partners.md) |
| `/devices` | Cihaz filosu: CRUD, bulk üretim, bulk config, firmware atama, unassign | [devices](../api/devices.md) |
| `/config-profiles` | Cihaz config şablonları | [config-profiles](../api/config-profiles.md) |
| `/firmware`, `/firmware/:id` | Firmware kataloğu: upload, indirme, cihaz listesi | [firmware](../api/firmware.md) |
| `/ota`, `/ota/:id` | Rollout sihirbazı + kampanya izleme (veri katmanı `features/firmware` üzerinden) | [firmware](../api/firmware.md) |
| `/alarm-rules` | Sistem varsayılan alarm eşikleri | [alarm-rules](../api/alarm-rules.md) |
| `/gateways`, `/gateways/:id` | LoRa/MQTT gateway envanteri | [iot-gateways](../api/iot-gateways.md) |
| `/integrations`, `/integrations/:id` | Webhook abonelikleri + teslimat geçmişi + test | [webhooks](../api/webhooks.md) |
| `/tickets`, `/tickets/:id` | Destek talepleri (partner ↔ admin) | [tickets](../api/tickets.md) |
| `/audit-logs` | Denetim kayıtları | [audit-logs](../api/audit-logs.md) |
| `/admin-users`, `/admin-users/:id` | Admin kullanıcı CRUD (superadmin) | [users](../api/users.md) |
| `/settings` | Sistem + SMTP ayarları | [system-settings](../api/system-settings.md) |
| `/account` | Oturum sahibi hesabı | [auth](../api/auth.md) |
| `/simulator` | **Cihaz Simülatörü** dev sayfası — lokal kontrol sunucusuna (`127.0.0.1:3005`) bağlanır | [simulator](simulator.md) |

## Dizin yapısı

```
src/
  features/<domain>/   account, admin-users, alarm-rules, audit-logs, auth, config-profiles,
                       dashboard, devices, firmware, gateways, integrations, ota, partners,
                       settings, simulator, tickets
  components/          ui / common / sidebar
  core/layouts/        MainLayout, AuthLayout
  routes/              AppRoutes.tsx, paths.ts
  lib/                 http.ts, utils.ts
```

## Önemli desenler

- `ota` feature'ının kendi veri katmanı yoktur — bilinçli olarak `features/firmware`
  hook'larını kullanır (rollout, firmware API tarafında da tek modüldür).
- `simulator` sayfası API'ye değil, lokaldeki simülatör kontrol sunucusuna istek atar
  (dev aracı; production'da anlamsızdır).
- Yıkıcı işlemler (silme, rollout iptal) `ConfirmDialog` ile onaylatılır ve API tarafında
  `@MinAdminRole` ile korunur.
