---
name: project-state
description: AnimaIOT guncel proje durumu — tamamlanan fazlar, auth, transaction, form konvansiyonlari
metadata:
  type: project
  updated: 2026-06-30
---

# AnimaIOT — Guncel Proje Durumu

Son guncelleme: 2026-06-30. Detayli README'ler: kok `README.md`, `apps/*/README.md`.

## Monorepo

| App | Port | Rol |
|-----|------|-----|
| `apps/api` | 3000 | NestJS REST + MQTT |
| `apps/web` | 5173 | Bireysel ciftci + partner UI |
| `apps/admin` | 5174 | Yonetim paneli |

Paylasimli: `@repo/types`, `@repo/ui`

Calistirma: `npm run api` | `npm run web` | `npm run admin`

## Tamamlanan buyuk isler

### 1. Coklu ulke (Multi-Country)

- `apps/api/src/common/countries.ts` + `apps/web/src/core/constants/countries.ts`
- City schema: `countryCode`, ulkeye gore filtreleme (`GET /cities?country=TR`)
- User: `country`, `language`; Farm: `countryCode`
- `FarmLocationFields` — ulke → sehir → ilce cascade
- Seed: TR, AZ, ES, RU, DE sehir verileri

### 2. JWT + Refresh Token auth

**Backend:**
- `RefreshTokenService` — issue, rotate (transaction), revoke, reuse detection
- Endpoint'ler: `POST /auth/refresh`, `POST /auth/logout`
- Env: `JWT_EXPIRES_IN=15m`, `JWT_REFRESH_EXPIRES_DAYS=30`
- Partner girisi de ayni servisi kullanir (`PartnersService`)

**Frontend (web + admin):**
- Store: `token` + `refreshToken` persist
- 401 → sessiz `POST /api/auth/refresh` → retry; basarisiz → logout
- Web: `createHttpClient.ts` (`http` + `partnerHttp`)
- Admin: `apps/admin/src/core/api/http.ts` (ayni mantik)
- Logout: refresh token sunucuda revoke

### 3. MongoDB transaction'lar

- `common/database/transaction.helper.ts` → `runInTransaction()`
- **Replica set zorunlu** — `MONGO_URI=...?replicaSet=rs0`, `rs.initiate()` API baslarken otomatik (`MONGO_AUTO_INIT_REPLICA_SET=true`); mongod'un `--replSet rs0` ile baslatilmasi bir kerelik manuel
- Transaction kullanan islemler: refresh rotate, assignment create, rollout create/cancel, firmware silme, admin cihaz silme, admin user silme

### 4. Admin panel (ayri app)

- Feature-based yapi (partners, devices, firmware, OTA, tickets, admin-users, audit-logs, integrations, settings, config-profiles, alarm-rules)
- Admin route'lari API'de ilgili modulde `admin-*.controller.ts` (god `admin` modulu kaldirildi)
- Sabit Turkce (`x-lang: tr`)

### 5. Form dialog reset timing (Faz 8)

**Kural:** `form.reset()` dialog **acilirken** (`useEffect` + `open`), kapanista degil.

| Bilesen | App |
|---------|-----|
| `AnimalFormDialog` | web |
| `DeviceFormDialog` | web |
| `FarmFormDialog` | web |
| `DeviceConfigDialog` | admin |
| `DeviceFormSheet` | admin |

Neden: Dialog kapanis animasyonu sirasinda reset alanlari gorunur sekilde sifirlar.

### 6. Diger admin/web duzeltmeleri

- `AdminUserFormSheet` — duzenleme modunda ayri schema (sifre zorunlu degil)
- `ConfigProfileFormSheet` — firmware mode → update policy/channel ayrimi
- `DeviceConfigDialog` — config profile vs alarm rules ayrimi (alarm `alarm-rules` domain)

## Mimari kararlar (ozet)

- Repository katmani yok — Mongoose + Service
- Use case yalnizca orkestrasyon (firmware deploy vb.)
- RBAC: `auth` + `users`, `@Roles()` global guard
- i18n: backend 6 dil (tr,en,az,es,ru,de), web 5 dil; admin sabit tr

## Dokumantasyon haritasi

| Dosya | Icerik |
|-------|--------|
| `README.md` | Kok ozet |
| `CLAUDE.md` | Hafif gotcha + skill yonlendirmesi |
| `.claude/skills/` | i18n, ui-conventions, verify (progressive disclosure) |
| `docs/` | Kanonik mimari / API / panel dokumanlari |
| `apps/api/README.md` | API modul haritasi + replica set |
| `apps/web/README.md` | Feature haritasi + form konvansiyonu |
| `apps/admin/README.md` | Admin feature haritasi |
| `apps/api/src/modules/README.md` | Modul klasor kurallari |
| `.claude/docs/animalot-mimari.md` | Genis mimari vizyon (oturum ciktilari; kalici degil) |

## Bekleyen / plan

- `.claude/plan.md` — coklu ulke plani (buyuk olcude uygulandi)
- Gateways route admin'de kapali (TODO)
- Redis altyapi hazir, pasif (`IS_REDIS_ENABLED=false`)

**How to apply:** Yeni ozellik veya refactor oncesi bu dosyaya bak; auth/transaction/form kurallarina uy. README'leri kod degisikligiyle birlikte guncelle.
