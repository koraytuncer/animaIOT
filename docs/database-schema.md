# AnimaIOT — MongoDB Şema Dokümantasyonu

> Kaynak: `apps/api/src/modules/**/*.schema.ts` + `apps/api/src/migrations/` taranarak çıkarıldı.
> **Son güncelleme: 2026-07-04** — bir mimari review sonrası best-practice elden geçirme uygulandı
> (ölü koleksiyon temizliği, eksik index'ler, soft delete, telemetry Time Series, audit log yazma yolu).
> Değişiklik detayları için bkz. §7.

## 1. Mimarinin özeti — iki paralel hiyerarşi

Veritabanı tasarımında en önemli nokta: sistemde **iki ayrı sahiplik ağacı** var ve bunlar `Assignment` üzerinden kesişiyor.

```
Partner (şirket/tenant)                    User (bireysel çiftçi)
  └─ Device (cihaz filosu)                 └─ Farm (çiftlik)
        │                                        └─ Animal (hayvan, küpe no)
        │                                              │
        └──────────────── Assignment (deviceId ↔ animalId, start/endDate) ────┘
```

- **Partner** = şirket hesabı (`accountType=company`). Cihaz filosunu yönetir, webhook/gateway/ticket/rollout gibi B2B özellikleri kullanır.
- **Farm/Animal** = bireysel kullanıcı hesabı (`accountType=individual`) kendi çiftliğini ve hayvanlarını yönetir.
- **Device**'in hem `farmId` (bireysel akış) hem `assignedToPartnerId` (partner akışı) alanı var — aynı cihaz modeli iki farklı sahiplik yolunu da destekliyor.
- İki ağaç birbirine doğrudan bağlı değil; bir partnernın cihazı bir bireysel kullanıcının hayvanına yalnızca `Assignment` kaydı ile eşleşir.

Bunun dışında `AccountType.Admin` (rolü `superadmin/admin/support/observer`) sistemi yöneten üçüncü bir kullanıcı sınıfı.

## 2. Koleksiyon envanteri (özet tablo)

| Koleksiyon | Şema dosyası | Durum | Ne işe yarar |
|---|---|---|---|
| `users` | `auth/user.schema.ts` | ✅ aktif · soft-delete | Tüm hesap tipleri (individual/company/admin) tek tabloda |
| `partners` | `partners/partner.schema.ts` | ✅ aktif · soft-delete | Şirket/tenant kaydı |
| `farms` | `farms/farm.schema.ts` | ✅ aktif · soft-delete | Bireysel kullanıcının çiftliği |
| `animals` | `animals/animal.schema.ts` | ✅ aktif · soft-delete | Hayvan kaydı (küpe no) |
| `animaltypes` | `animals/animal-type.schema.ts` | ✅ aktif | Tür+ırk taksonomisi (seed data) |
| `cities` | `cities/city.schema.ts` | ✅ aktif | İl/ilçe taksonomisi (seed data, çoklu ülke) |
| `devices` | `devices/device.schema.ts` | ✅ aktif · soft-delete | Cihaz kütüğü |
| `assignments` | `assignments/assignment.schema.ts` | ✅ aktif | Device↔Animal eşleştirme geçmişi |
| `telemetries` | `telemetry/telemetry.schema.ts` | ✅ aktif · **Time Series** | Cihazdan gelen sensör verisi (zaman serisi, 2 yıl retention) |
| `alarms` | `alarms/schemas/alarm.schema.ts` | ✅ aktif | Eşik aşımı olayları |
| `alarmrules` | `alarm-rules/schemas/alarm-rule.schema.ts` | ✅ aktif | Alarm eşik tanımları (system/farm/device scope) |
| `configprofiles` | `config-profiles/schemas/config-profile.schema.ts` | ✅ aktif · soft-delete | Yeniden kullanılabilir cihaz çalışma config şablonu |
| `firmwareversions` | `firmware/schemas/firmware-version.schema.ts` | ✅ aktif · soft-delete | Firmware binary kataloğu |
| `firmwarerollouts` | `firmware/schemas/firmware-rollout.schema.ts` | ✅ aktif | OTA dağıtım kampanyası |
| `firmwareupdaterecords` | `firmware/schemas/firmware-update-record.schema.ts` | ✅ aktif | Cihaz bazlı OTA deneme kaydı |
| `gateways` | `iot-gateways/schemas/gateway.schema.ts` | ✅ aktif · soft-delete | LoRa gateway envanteri |
| `webhooks` | `webhooks/schemas/webhook.schema.ts` | ✅ aktif · soft-delete | Partner bazlı webhook aboneliği |
| `webhookdeliveries` | `webhooks/schemas/webhook-delivery.schema.ts` | ✅ aktif | Webhook teslim deneme logu |
| `tickets` | `tickets/ticket.schema.ts` | ✅ aktif | Partner ↔ admin destek talebi |
| `refreshtokens` | `auth/schemas/refresh-token.schema.ts` | ✅ aktif | JWT refresh token rotasyonu (TTL ile otomatik silinir) |
| `passwordresettokens` | `auth/schemas/password-reset-token.schema.ts` | ✅ aktif | "Şifremi unuttum" tek kullanımlık token'ı (TTL ile otomatik silinir) |
| `auditlogs` | `audit-logs/schemas/audit-log.schema.ts` | ✅ aktif | Admin aksiyon denetim günlüğü (**yazma yolu eklendi** — §4) |
| `smtpsettings` | `system-settings/schemas/smtp-settings.schema.ts` | ✅ aktif | Tekil SMTP config dokümanı |
| `systemsettings` | `system-settings/schemas/system-settings.schema.ts` | ✅ aktif | Tekil sistem geneli config dokümanı |
| `migrations` | (schema yok, `runner.ts`) | ✅ aktif | Uygulanan migration takibi |
| ~~`devicegroups`~~ | *(kaldırıldı)* | ❌ **silindi** | Ulaşılamaz rollout hedefi — dead path koddan çıkarıldı (§4) |
| ~~`firmwares`~~ | *(kaldırıldı)* | ❌ **silindi** | Referanssız ölü koleksiyon (§4) |

## 3. Koleksiyon detayları ve ilişkiler

### users
Tüm hesap tipleri tek koleksiyonda: `accountType` (`individual` / `company` / `admin`) alanı ayırt eder.
- `partnerId → partners._id` (yalnız `company` tipinde dolu)
- `role` (yalnız `admin` tipinde anlamlı: `superadmin/admin/support/observer`)
- Referans alan: `farms.userId`, `refreshtokens.userId`, `passwordresettokens.userId`, `auditlogs.adminUserId`, `tickets.createdBy`, `firmwarerollouts.createdBy`
- **Soft delete:** `email` benzersizliği partial unique index ile (yalnız silinmemiş kayıtlar).

### partners
Şirket/tenant. `cityId → cities._id`, `districtId → cities.districts[]._id` (gömülü alt-belgeye referans).
Referans alan: `users.partnerId`, `devices.assignedToPartnerId`, `tickets.partnerId`, `gateways.partnerId`, `webhooks.partnerId`, `webhookdeliveries.partnerId`, `firmwarerollouts.targetPartnerIds[]`, `alarms.partnerId`. **Soft delete** (`email` partial unique).

### farms
Bireysel kullanıcının çiftliği. `userId → users._id`, `cityId → cities._id`.
Referans alan: `animals.farmId`, `alarms.farmId`, `alarmrules.entityId` (scope=`farm`, polymorphic). **Soft delete.** `userId` index'i var.

### animals
`farmId → farms._id`, `earTag` global unique (partial — silinmemişler arası). `animalType`/`breed` → `animaltypes` koleksiyonuna **string kod** ile bağlı (bilinçli tercih, ObjectId FK değil).
Referans alan: `assignments.animalId`, `alarms.animalId`. **Soft delete.**

### animaltypes / cities
Salt taksonomi/seed verisi (migration ile dolduruluyor). Embedded alt-diziler: `animaltypes.breeds[]`, `cities.districts[]`. `cities` `autoIndex:false` — `{countryCode,code}` unique index'i migration ile açıkça kuruluyor (§5).

### devices
Cihaz kütüğü — merkezi tablo. `farmId → farms._id`, `assignedToPartnerId → partners._id`, `currentFirmwareId → firmwareversions._id`, `configProfileId → configprofiles._id`.
Referans alan: `assignments.deviceId`, `telemetries.deviceId`, `alarms.deviceId`, `tickets.deviceId`, `firmwareupdaterecords.deviceId`, `firmwarerollouts.targetDeviceIds[]`.
**Soft delete.** `deviceCode` ve `hardwareId` partial unique; `{assignedToPartnerId,status}` compound index.

### assignments
Device ↔ Animal join tablosu, zaman aralıklı (`startDate`/`endDate`). Partial unique index `{deviceId}` (`endDate:null`) — bir cihazın aynı anda yalnız bir aktif ataması. **Soft delete yok** (join/geçmiş kaydı).

### telemetries — MongoDB Time Series
Cihazdan gelen ham sensör verisi. **Time Series koleksiyonu:** `timeField=timestamp`, `metaField=deviceId`, `granularity=seconds`, `expireAfterSeconds=730 gün` (otomatik retention). Yalnız append (`create`) ile yazılır, `find/sort/limit` ile okunur — bireysel update/delete yok, TS için ideal. Ayarlar: `telemetry/telemetry.constants.ts`.

### alarms / alarmrules
`alarms`: tetiklenen olay kaydı; `deviceId` zorunlu, `farmId/partnerId/animalId` denormalize (sorgu hızı için). `alarmrules`: `scope` + `entityId` polymorphic, partial unique index'lerle "bir entity için tek kural". **Soft delete yok** (olay/kural kayıtları).

### configprofiles / firmwareversions / firmwarerollouts / firmwareupdaterecords
OTA/konfigürasyon domaini:
- `configprofiles`: cihaza uygulanabilir hazır config şablonları. **Soft delete.**
- `firmwareversions`: firmware binary kataloğu, `{version,hardwareType}` partial unique. **Soft delete** (blob storage korunur — geri getirilebilirlik; fiziksel GC ileriye bırakıldı).
- `firmwarerollouts`: OTA kampanyası — hedefleme 4 şekilde (`devices`/`partners`/`hardware_type`/`config_profile`). `firmwareId → firmwareversions`. *(device_group hedeflemesi kaldırıldı — §4.)*
- `firmwareupdaterecords`: rollout+cihaz başına deneme/sonuç kaydı. `fromFirmwareId` (rollout öncesi
  firmware) geri dönüş hedefi için saklanır; `isRollback: true` kayıtlar geri alınan rollout'un
  (`rolloutId`) cihazlarını eski sürüme döndürür. `firmwarerollouts` geri dönüşü `rolledBackAt`,
  `rollbackTrigger`, `rollbackDeviceCount`, `rollbackSkippedCount` ile izler (migration gerekmez — yeni
  alanlar opsiyonel, sorgular `isRollback: { $ne: true }` kullanır).

### gateways / webhooks / webhookdeliveries
Partner bazlı entegrasyon altyapısı. `gateways` ve `webhooks` **soft delete** (`gatewayCode` partial unique). `webhookdeliveries` teslimat logu — `{webhookId,createdAt}` index'i var.

### tickets
Partner ↔ admin destek talebi. `partnerId`, `createdBy → users`, `deviceId` opsiyonel.

### refreshtokens
Auth oturum/rotasyon. `expiresAt` TTL index (otomatik silme), `tokenHash` unique (ham token saklanmaz).

### passwordresettokens
"Şifremi unuttum" bağlantısı. `userId → users`, `tokenHash` unique (SHA-256; ham token yalnızca maildeki
bağlantıda), `expiresAt` TTL index (`PASSWORD_RESET_TOKEN_TTL_MINUTES`, varsayılan 60 dk), `usedAt` (tüketildiği
veya geçersiz kılındığı an). Kullanıcı başına yalnızca son bağlantı geçerlidir. Ayrıntı: [auth.md](api/auth.md).

### auditlogs
Admin denetim günlüğü. `AuditLogsService.record()` ile kritik admin aksiyonlarında yazılır (§4). `adminUserId → users`. **Soft delete yok** (append-only denetim kaydı).

### smtpsettings / systemsettings
Her biri **tekil doküman** (singleton). SMTP parolası AES-256-GCM ile şifreli; `MailService` her gönderimde
`smtpsettings`'i okur (SMTP testi + şifre sıfırlama maili).

### migrations
Mongoose şeması yok; `runner.ts` `{name, appliedAt}` yazar, tekrar çalışmayı engeller.

## 4. Ölü/yarım kalmış koleksiyonlar — çözüldü

### ❌ `firmwares` — kaldırıldı
Referanssız ölü koleksiyondu; `20260704130000-drop-dead-collections` migration'ı ile drop edildi.

### ❌ `devicegroups` — kaldırıldı
CRUD/UI olmadığı için hiç dolmayan, yalnız rollout hedeflemesince okunan ölü koleksiyon. Dead targeting yolu koddan çıkarıldı (`RolloutTargetType.DeviceGroup`, `deviceGroupId`, `DeviceGroup` şeması/model kaydı) ve koleksiyon drop edildi. İleride gerçek device-group özelliği gerekirse CRUD+UI ile ayrı feature olarak yapılmalı.

### ✅ `auditlogs` — yazma yolu eklendi
`AuditLogsService.record()` metodu eklendi ve kritik admin aksiyonlarına controller seviyesinde bağlandı:
kullanıcı create/update/delete, cihaz delete + bulk-delete, partner approve/apikey/assign-devices,
ayar değişiklikleri, firmware rollout. Aktör (admin kimliği + IP) `@CurrentAuditActor()` decorator'ı ile
alınır. Denetim yazımı ana işlemi bloklamaz (hata yutulur, loglanır).

## 5. Index durumu (güncel)

| Koleksiyon | Index'ler | Not |
|---|---|---|
| `users` | `email` **partial unique** (deletedAt:null), `{partnerId,accountType}` | Partner kullanıcı listeleme index'i eklendi |
| `partners` | `email` **partial unique**, `apiKey` **partial unique** | apiKey: `/v1/*` isteklerinde hash lookup |
| `farms` | `userId` | **eklendi** — `FarmsService.findAll` sorgusu |
| `animals` | `earTag` **partial unique**, `{farmId,status}` | çiftlik listesi + dashboard sayımları |
| `tickets` | `{partnerId,createdAt:-1}`, `{status,createdAt:-1}` | |
| `auditlogs` | `{createdAt:-1}`, `{action,createdAt:-1}`, `{adminUserId,createdAt:-1}` | TTL yok (denetim izi korunur) |
| `devices` | `deviceCode` **partial unique**, `hardwareId` **partial unique**, `farmId`, `{assignedToPartnerId,status}` | status filtreli partner listeleri için compound **eklendi** |
| `assignments` | `{animalId,endDate}`, `{deviceId,endDate}`, `{deviceId}` partial unique | Değişmedi (sağlam) |
| `telemetries` | Time Series meta+time native + `{deviceId,timestamp:-1}` | Retention: `expireAfterSeconds` |
| `alarms` | `deviceId`, `farmId`, `partnerId`, `animalId`, `{deviceId,type,status}` | Değişmedi |
| `alarmrules` | 2 partial unique | Değişmedi |
| `refreshtokens` | `userId`, `tokenHash` unique, `expiresAt` TTL | Değişmedi |
| `passwordresettokens` | `userId`, `tokenHash` unique, `expiresAt` TTL | Yeni (şifre sıfırlama) |
| `firmwareversions` | `{version,hardwareType}` **partial unique** | |
| `gateways` | `gatewayCode` **partial unique**, `partnerId` | partnerId index'i **eklendi** |
| `webhookdeliveries` | `partnerId`, `{webhookId,createdAt:-1}` | compound **eklendi** |
| `cities` | `{countryCode,code}` unique | `autoIndex:false` — migration ile açıkça kuruluyor |

**Not (soft delete + unique):** Soft delete uygulanan koleksiyonlarda tüm benzersizlik kısıtları
`partialFilterExpression: { deletedAt: null }` ile partial'a çevrildi — silinen bir kayıt, aynı
benzersiz değerle yeni kayıt oluşturmayı engellemez.

## 6. Soft delete altyapısı

`common/database/soft-delete.plugin.ts` — reusable Mongoose plugin:
- Şemaya `deletedAt` (default null) + `deletedBy` alanları ekler.
- Tüm okuma/güncelleme query'lerine otomatik `deletedAt: null` filtresi koyar (silinenler gizli).
- Escape hatch: `.setOptions({ withDeleted: true })` ile silinmişlere erişim (restore/denetim).
- `softDeletePatch(deletedBy?)` yardımcısı ile delete call-site'ları `findByIdAndUpdate` set'e çevrildi.

**Uygulanan:** devices, animals, farms, partners, users, gateways, configprofiles, webhooks, firmwareversions.
**Uygulanmayan** (append-only/log/join/sistem): telemetries, alarms, auditlogs, refreshtokens, passwordresettokens,
webhookdeliveries, firmwareupdaterecords, assignments, migrations, cities, animaltypes.

## 7. Uygulanan değişiklikler (2026-07-04 best-practice pass)

1. **Ölü temizlik** — `firmwares` + `devicegroups` koleksiyonları ve `DeviceGroup` dead kodu kaldırıldı.
2. **Eksik index'ler** — `farms.userId`, `users.{partnerId,accountType}`, `gateways.partnerId`,
   `devices.{assignedToPartnerId,status}`, `webhookdeliveries.{webhookId,createdAt}` + `cities` unique garanti.
3. **Soft delete** — plugin + partial unique index dönüşümü + delete call-site'ları (§6).
4. **Telemetry → Time Series** — retention (2 yıl) ile; DB temizken migrate edildi.
5. **Audit log yazma yolu** — `record()` + kritik admin aksiyonlarına wiring (§4).

Migration'lar: `20260704130000`…`20260704160000` (`registry.ts`). Hepsi idempotent.

### Bilinçli olarak yapılmayanlar (review önerileri, gerekçeli ret)

1. **User tablosunu bölme** — `accountType` + discriminator single-table yaygın/savunulabilir; bölmek join karmaşıklığı ekler.
2. **`animalType`/`breed` → ObjectId FK** — kod bilinçli string-kod taksonomi kullanıyor (`GET /animals/taxonomy`); değişim büyük migration, getiri tartışmalı.
3. **`tenantId` her koleksiyona** — tek "tenant" yok (çift sahiplik kökü); mevcut `farmId`/`partnerId` zaten scope sağlıyor, redundant `tenantId` gürültü olur.
4. **Device ownership → polymorphic** — açık `farmId`/`assignedToPartnerId` alanları okunabilir; refactor orta risk, net kazanç yok.

## 8. Güvenlik sıkılaştırması (2026-11)

- `users.passwordChangedAt` — son parola değişimi; bundan önce üretilmiş access token'lar reddedilir.
  `users.lastLoginAt` artık her başarılı girişte yazılır.
- `devices.deviceSecret` / `devices.pairingCode` — `select: false`; yalnızca kimlik doğrulama ve claim
  sorgularında açıkça seçilir.
- `smtpsettings.password` — AES-256-GCM (`enc:v1:` önekli); eski düz metin kayıtlar okunmaya devam eder,
  bir sonraki güncellemede şifrelenir.
- `migration_locks` — `npm run migrate` eş zamanlı çalıştırma kilidi (tek belge; 30 dk sonra bayatlar).
- Index'ler `20261124120000-security-hardening-indexes` migration'ı ile kurulur.
- Demo seed'leri (`seed-partners-admin`, `seed-demo-device-secrets`) `NODE_ENV=production` iken veri yazmaz.

## 9. IoT veri hattı sertleştirmesi (2026-11)

Migration: `20261124130000-iot-pipeline-hardening` (idempotent; index'ler şemalarda da tanımlı).

| Koleksiyon | Değişiklik |
|------------|------------|
| `firmwareupdaterecords` | Cihaz ve rollout sorguları için index'ler; cihaz başına tek aktif kayıt (partial unique). Migration önce yinelenen aktif kayıtların eskilerini iptal eder |
| `firmwarerollouts` | Durum/zamanlama index'leri; yeni alanlar `eligibleDevices`, `failureThresholdPercent`, `haltedAt`, `haltReason` |
| `alarms` | Cihaz + tip başına tek aktif alarm (partial unique). Migration önce yinelenen aktif alarmların eskilerini çözülmüş sayar |
| `webhookdeliveries` | Retry işi için `{status, nextAttemptAt}`; `createdAt` üzerinde 30 günlük TTL. Retry bilgisi olmayan eski `pending` kayıtlar `failed` yapılır |
| `devices` | Offline izleme için `{status, lastSeenAt}` |
| `telemetries` | Time-series granularity `seconds` → `minutes` (`collMod`). **Geri alınamaz** — granularity yalnızca büyütülebilir |

