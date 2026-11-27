# Admin Paneli — `apps/admin`

Sistem yönetim paneli. Tüm `/api/admin/*` uçlarını tüketir. Kullanıcılar `accountType=admin`
hesaplarıdır; yetkiler rol hiyerarşisine göre daralır: `superadmin > admin > support > observer`.

## Teknoloji

Web paneli ile aynı stack: React 19 + Vite, React Router v7, React Query + Zustand,
RHF + Zod v4, shadcn/ui + Tailwind v4, Lucide. **i18n sabit `tr`** (çok dilli değildir).
HTTP ve oturum: paylaşımlı `@repo/http` (`createWebSession`, `session: 'admin'`) — kurulum
`src/core/api/session.ts`'te, web paneli ile tek kaynak ([packages.md](../packages.md)).

## Rotalar ve sayfalar

| Rota | Sayfa | Tükettiği API |
|------|-------|----------------|
| `/login` | Admin girişi | [auth](../api/auth.md) |
| `/forgot-password`, `/reset-password?token=…` | Şifremi unuttum: bağlantı isteme + yeni şifre (admin hesaplarının maildeki bağlantısı) | [auth](../api/auth.md) `POST /auth/forgot-password`, `/auth/reset-password` |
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
| `/settings` | Sistem + SMTP ayarları; "Test E-posta Gönder" kayıtlı ayarlarla oturum sahibinin adresine gerçek mail atar | [system-settings](../api/system-settings.md) |
| `/account` | Oturum sahibi hesabı | [auth](../api/auth.md) |
| `/simulator` | **Cihaz Simülatörü** dev sayfası — lokal kontrol sunucusuna (`127.0.0.1:3005`) bağlanır | [simulator](simulator.md) |

## Dizin yapısı

```
src/
  features/<domain>/   account, admin-users, alarm-rules, audit-logs, auth, config-profiles,
                       dashboard, devices, firmware, gateways, integrations, ota, partners,
                       settings, simulator, tickets
  components/          common (ProtectedRoute, RequireRole, NavUser ...) / sidebar
                       (shadcn/ui + DataTable vb. `@repo/ui` paketindedir)
  core/api/            http.ts, queryClient.ts, session.ts (oturum + cache temizliği)
  core/config/         features.ts (SIMULATOR_ENABLED)
  hooks/               usePermission, usePersistHydrated
  core/layouts/        MainLayout, AuthLayout
  routes/              AppRoutes.tsx, paths.ts
  lib/                 adminCopy.ts, labels.ts, date.ts
```

## Önemli desenler

- `ota` feature'ının kendi veri katmanı yoktur — bilinçli olarak `features/firmware`
  hook'larını kullanır (rollout, firmware API tarafında da tek modüldür).
- `simulator` sayfası API'ye değil, lokaldeki simülatör kontrol sunucusuna istek atar. Yalnızca
  `vite dev` altında (ya da `VITE_ENABLE_SIMULATOR=true` ile derlenirse) rota, menü ve kod pakete girer;
  varsayılan production derlemesinde tamamen elenir. Ortam değişkenleri: `apps/admin/.env.example`.
- Yıkıcı işlemler (silme, rollout iptal) `ConfirmDialog` ile onaylatılır ve API tarafında
  `@MinAdminRole` ile korunur.
- **Rol bazlı arayüz:** `usePermission` → `canManage` (admin/superadmin), `canManageTickets`
  (support + admin + superadmin), `isSuperAdmin`. Observer salt okur; support yalnızca destek taleplerini
  yönetir. Yazma butonları yetkisiz rolde pasif görünür, satır aksiyonları gizlenir; `RequireRole` rota
  seviyesinde korur (simülatör). Asıl denetim API tarafındadır.
- **Oturum modeli (httpOnly cookie):** refresh token httpOnly cookie'de (`animaiot_rt_admin`), access token yalnızca
  bellekte; localStorage'da sadece profil (`animaiot-admin-auth`). Ayrıntı: [web.md](web.md) ve [api/auth.md](../api/auth.md).
  Yönetici olmayan bir hesapla girişte açılan cookie oturumu hemen kapatılır.
- **Oturum kapatma:** `adminSession.logout()` cookie'yi iptal eder, profil ve React Query cache'ini temizler.
- **Şifre değiştirme:** Hesabım sayfasında `ChangePasswordCard` (`@repo/ui`) — `POST /auth/change-password`.
- **OTA dağıtımı:** kademeli yüzde ve ileri tarihli başlatma backend'de gerçekten uygulanır. Sihirbaz isteğe
  bağlı *otomatik durdurma eşiği* (`failureThresholdPercent`) ve *Geri dönülecek sürüm* (`rollbackFirmwareId`;
  yalnızca dağıtılan sürümle ortak donanımı destekleyen diğer sürümler listelenir, boş → "önceki sürüm")
  alır, `scheduledAt` ISO 8601 gönderilir. Oluşturma sonucu hedef / uygun / seçilen / atlanan sayılarını
  gösterir. Detay sayfası otomatik durdurulan dağıtımı (`haltedAt`, `haltReason`; durum `failed`) uyarı
  olarak, uygun cihaz sayısını, eşiği ve geri dönüş sürümünü özet kartında gösterir.
- **Otomatik geri dönüş:** dağıtım otomatik durdurulduğunda yeni sürümü almış/denemiş cihazlar backend'de
  seçilen geri dönüş sürümüne (yoksa cihazın önceki sürümüne) geri döndürülür. Detay sayfası geri dönüşü
  (`rolledBackAt`, `rollbackTrigger`, kuyruğa alınan / atlanan cihaz sayısı, `rollbackProgress`) ayrı bir
  uyarıda gösterir; geri dönüş kayıtları cihaz listesinde "Geri dönüş" rozetiyle işaretlenir ve dağıtım
  ilerlemesine sayılmaz. İptal yalnızca `pending` / `in_progress` durumunda sunulur; iptal diyaloğunda
  "Yeni sürümü almış cihazları geri döndür" seçilirse iptal `{ rollback: true }` ile gönderilir.
  Ayrıntı: [api/firmware.md](../api/firmware.md#otomatik-geri-dönüş-rollback).
- **Firmware yükleme:** isteğe bağlı *Beklenen SHA-256* alanı — sunucu yüklenen dosyanın özetini bununla karşılaştırır.
- **Webhook teslimatları:** `?limit=` ile en yeni 50 kayıt istenir (sunucu üst sınırı 200).
- **Firmware yükleme:** genel 15 sn zaman aşımı uygulanmaz; ilerleme yüzdesi yükleme panelinde gösterilir.
- **Kod bölme / hata sınırı:** sayfalar `React.lazy` ile yüklenir; `MainLayout`, paylaşımlı `SidebarAppLayout`'u
  (`@repo/ui`) kullanır: `<Outlet />` çevresinde `RouteErrorBoundary` + `Suspense`.
- **`@repo/ui` çeviri sözleşmesi:** `core/i18n/index.ts` içindeki kaynak `UiTranslations` tipine karşı
  doğrulanır (eksik anahtar derleme hatasıdır).
