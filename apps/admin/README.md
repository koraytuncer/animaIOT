# AnimaIOT Admin Panel

React 19 + Vite + TypeScript yönetim paneli. Tüm API istekleri `/api` proxy üzerinden gider.

## Genel Kurallar

| Konu | Açıklama |
|------|----------|
| Routing | React Router DOM v7 — `src/routes/AppRoutes.tsx` |
| State | Zustand (auth), TanStack React Query (server state) |
| Form | React Hook Form + Zod |
| UI | `@repo/ui` (shadcn tabanlı paylaşımlı paket) |
| HTTP | `src/core/api/session.ts` — paylaşımlı `@repo/http` oturumu (httpOnly cookie refresh, 401 refresh, toast) |
| Auth | JWT access + refresh token; logout'ta `POST /auth/logout` |

## Feature Haritası

```
auth ──────────► JWT oturum, ProtectedRoute
dashboard ─────► Ana sayfa, modül kartları
partners ─────────► Partner onay, atama, API key
devices ───────► Cihaz envanteri, config dialog
firmware ──────► OTA deposu, rollout, DeviceConfigDialog
config-profiles► Runtime config şablonları
tickets ───────► Destek talepleri
admin-users ───► Ekip & yetkiler
audit-logs ────► Denetim kayıtları
integrations ──► Webhook yönetimi
settings ──────► Sistem + SMTP
account ───────► Oturum açmış admin profili
gateways ──────► (route kapalı — TODO)
users ─────────► Yer tutucu (route yok)
```

## HTTP ve oturum

- `http.ts`: 401 alındığında `/api/auth/refresh` ile sessiz token yenileme (eşzamanlı istekler tek promise paylaşır)
- `useAuthStore`: `token` + `refreshToken` persist
- Çıkış: `authService.logout(refreshToken)` → `POST /auth/logout`, ardından store temizleme
- Admin paneli sabit `x-lang: tr`

## Feature Dokümantasyonları

| Feature | README | Route |
|---------|--------|-------|
| Auth | [features/auth/README.md](src/features/auth/README.md) | `/login` |
| Dashboard | [features/dashboard/README.md](src/features/dashboard/README.md) | `/` |
| Partners | [features/partners/README.md](src/features/partners/README.md) | `/partners`, `/partners/:id` |
| Devices | [features/devices/README.md](src/features/devices/README.md) | `/devices` |
| Tickets | [features/tickets/README.md](src/features/tickets/README.md) | `/tickets`, `/tickets/:id` |
| Firmware | [features/firmware/README.md](src/features/firmware/README.md) | `/firmware`, `/firmware/:id` |
| Config Profiles | [features/config-profiles/README.md](src/features/config-profiles/README.md) | `/config-profiles` |
| Admin Users | [features/admin-users/README.md](src/features/admin-users/README.md) | `/admin-users` |
| Audit Logs | [features/audit-logs/README.md](src/features/audit-logs/README.md) | `/audit-logs` |
| Integrations | [features/integrations/README.md](src/features/integrations/README.md) | `/integrations`, `/integrations/:id` |
| Settings | [features/settings/README.md](src/features/settings/README.md) | `/settings` |
| Account | [features/account/README.md](src/features/account/README.md) | `/account` |
| Gateways | [features/gateways/README.md](src/features/gateways/README.md) | *(devre dışı)* |
| Users | [features/users/README.md](src/features/users/README.md) | *(yer tutucu)* |

## API Dokümantasyonu

Backend modül README'leri: [apps/api/README.md](../api/README.md)
