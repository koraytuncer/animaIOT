# AnimaIOT API

NestJS tabanlı backend. Tüm HTTP endpoint'leri `/api` prefix'i altındadır.

## Genel Kurallar

| Konu | Açıklama |
|------|----------|
| Base URL | `http://localhost:3000/api` (geliştirme) |
| Kimlik doğrulama | `Authorization: Bearer <JWT>` + opaque refresh token (`POST /auth/refresh`) |
| Dil | `x-lang: tr \| en \| az \| es \| ru` (varsayılan: `tr`) |
| Başarılı yanıt | `{ success: true, message: string, data: T }` |
| Hata yanıtı | `AllExceptionsFilter` — i18n çevrilmiş mesaj |

## Modül Haritası

Domain modülleri; admin paneli endpoint'leri ilgili modülde `controllers/admin-*.controller.ts` olarak tanımlıdır (`/api/admin/...`).

```
auth ───────────────► User (bireysel + admin girişi)
users ──────────────► Admin kullanıcı CRUD          @Controller('admin/users')
partners ──────────────► Partner + admin partner yönetimi  @Controller('admin/partners')
farms ──────────────► Farm
animals ────────────► Animal, AnimalType
devices ────────────► Device                         @Controller('admin/devices')
config-profiles ────► ConfigProfile şablonları      @Controller('admin/config-profiles')
firmware ───────────► Firmware, Rollout           @Controller('admin/firmware')
ota ────────────────► Cihaz OTA check/download
assignments ────────► Assignment (Animal ↔ Device)
telemetry ──────────► Telemetry (MQTT)
dashboard ──────────► Özet istatistikler
cities ─────────────► City (referans veri)
tickets ────────────► Ticket                        @Controller('admin/tickets')
audit-logs ─────────► Denetim kayıtları             @Controller('admin/audit-logs')
webhooks ───────────► Outbound webhook              @Controller('admin/webhooks')
system-settings ────► Sistem + SMTP ayarları        @Controller('admin/settings')
mail ───────────────► SMTP ile mail gönderimi (MailService; controller yok)
iot-gateways ───────► LoRa/MQTT gateway             @Controller('admin/gateways')
alarm-rules ────────► Alarm esikleri                @Controller('admin/alarm-rules')
```

## Mimari Prensipler

| Konu | Karar |
|------|-------|
| God module yok | Her domain kendi modülünde |
| Admin route'ları | Aynı modülde `controllers/admin-*.controller.ts` |
| Modül klasör yapısı | Karmaşıklığa göre — [modules/README.md](src/modules/README.md) |
| Use case | Sadece orkestrasyon (ör. `DeployFirmwareUseCase`) |
| Repository | Yok — Mongoose + Service yeterli |
| RBAC modülü | Yok — `auth` + `users` yeterli (Admin/Partner) |
| DeviceConfigService | `devices` domain'inde (profil sadece şablon) |

## Modül Dokümantasyonları

Modül klasör yapısı ve yeni modül kuralları: **[src/modules/README.md](src/modules/README.md)**

| Modül | README | Rol |
|-------|--------|-----|
| Auth | [modules/auth/README.md](src/modules/auth/README.md) | Bireysel kullanıcı kayıt/giriş |
| Partners | [modules/partners/README.md](src/modules/partners/README.md) | Partner kayıt, giriş, admin partner yönetimi |
| Farms | [modules/farms/README.md](src/modules/farms/README.md) | Çiftlik CRUD |
| Animals | [modules/animals/README.md](src/modules/animals/README.md) | Hayvan CRUD + taksonomi |
| Devices | [modules/devices/README.md](src/modules/devices/README.md) | Cihaz CRUD + admin cihaz yönetimi |
| Assignments | [modules/assignments/README.md](src/modules/assignments/README.md) | Cihaz–hayvan eşleştirme |
| Telemetry | [modules/telemetry/README.md](src/modules/telemetry/README.md) | MQTT telemetri ingestion |
| OTA | [modules/ota/README.md](src/modules/ota/README.md) | Cihaz firmware güncelleme |
| Dashboard | [modules/dashboard/README.md](src/modules/dashboard/README.md) | Özet istatistikler |
| Cities | [modules/cities/README.md](src/modules/cities/README.md) | İl/ilçe referans verisi |
| Tickets | [modules/tickets/README.md](src/modules/tickets/README.md) | Destek talepleri |

## Ortak Altyapı

- `common/guards` — JWT, rol kontrolü (`AccountType.Admin`, `AccountType.Company`)
- `common/messages.ts` — i18n mesaj anahtarları
- `common/interceptors/transform.interceptor.ts` — standart response zarfı
- `common/database/transaction.helper.ts` — `runInTransaction()`; kullanan modüller: auth (refresh rotate, şifre sıfırlama), assignments, firmware (rollout/silme), devices (admin silme), users (admin silme)
- `migrations/` — MongoDB veri migrasyonları

## Production Kurulumu

### Replica Set (Transaction desteği için zorunlu)

Mongoose transaction'ları yalnızca **replica set**'e bağlı MongoDB'de çalışır.

#### Otomatik (rs.initiate)

`MONGO_AUTO_INIT_REPLICA_SET=true` (varsayılan) iken API başlarken veya şu komutla `rs.initiate()` otomatik çalışır:

```bash
npm run setup:replica-set --workspace=apps/api
```

Zaten PRIMARY ise atlanır (idempotent).

#### Manuel (bir kerelik — mongod yapılandırması)

`mongod` sürecinin replication modunda başlaması gerekir; bunu uygulama kodu değiştiremez:

1. Çalışan `mongod` servisini durdurun.
2. `mongod`'u `--replSet rs0` ile yeniden başlatın (Windows servis: `mongod.cfg` → `replication: { replSetName: rs0 }`).
3. `.env` içinde `MONGO_URI=...?replicaSet=rs0` olduğundan emin olun.
4. `npm run api` — init otomatik; veya `npm run setup:replica-set --workspace=apps/api`.

`rs.status()` ile `PRIMARY` doğrulanabilir.

Bu adım atlanırsa transaction kullanan işlemler (refresh rotate, atama, rollout, cihaz/admin user silme) çalışma zamanında hata verir.

### İlk admin ve sırlar (production)

- **Demo hesaplar production'da oluşturulmaz.** `NODE_ENV=production` iken `npm run migrate`,
  `admin@animaiot.com / admin123` gibi demo admin/partner hesaplarını ve bilinen demo cihaz secret'larını
  yazmaz. Bunlar yalnızca geliştirme ortamı içindir.
- **İlk süper admin**: `INITIAL_ADMIN_EMAIL` ve `INITIAL_ADMIN_PASSWORD` (en az 8 karakter) tanımlayın.
  API açılışında sistemde hiç süper admin yoksa hesap oluşturulur. Ardından değişkenleri ortamdan
  kaldırın ve `POST /api/auth/change-password` ile parolayı değiştirin.
- **Ortam doğrulaması**: production'da `JWT_SECRET` en az 32 karakter olmalı ve örnek değer
  (`change-me-in-production`) olamaz; `SECRETS_ENCRYPTION_KEY` tam 64 hex karakter olmalı ve
  `.env.example`'daki örnek anahtar olamaz. Aksi halde API başlamaz.
- **Reverse proxy**: load balancer / nginx arkasında `TRUST_PROXY` ayarlayın (ör. `1`). Ayarlanmazsa
  tüm istemciler proxy IP'sini paylaşır: giriş rate limit'i herkes için ortaklaşır ve audit log IP'leri anlamsızlaşır.
- **E-posta (şifre sıfırlama)**: SMTP ayarları env'de değil, admin panelinde (Sistem Ayarları →
  E-posta / SMTP) tutulur; "Test E-posta Gönder" ile doğrulayın. Maildeki bağlantılar `WEB_APP_URL`
  (bireysel + partner) ve `ADMIN_APP_URL` (admin) adreslerine gider — production'da ikisini de panellerin
  public adresine ayarlayın (tanımsızsa açılışta uyarı loglanır ve bağlantılar `localhost`'a işaret eder).
  Bağlantı ömrü `PASSWORD_RESET_TOKEN_TTL_MINUTES` (varsayılan 60). SMTP yapılandırılmamışsa istek yine
  başarılı döner, mail gönderilmez ve uyarı loglanır; geliştirmede (`NODE_ENV≠production`) sıfırlama
  bağlantısı loga yazılır.
- **Migration kilidi**: `npm run migrate` aynı anda yalnızca bir kez çalışır (`migration_locks`).
