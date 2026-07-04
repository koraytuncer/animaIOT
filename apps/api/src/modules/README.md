# API Modül Yapısı

Her klasör = bir **domain modülü**. Admin paneli route'ları aynı modülde `controllers/admin-*.controller.ts` olarak tanımlanır (`/api/admin/...`).

Detaylı modül haritası: [apps/api/README.md](../../README.md)

## Temel kural

**Klasör derinliği karmaşıklığa göre ölçeklenir** — her modülün firmware ile birebir aynı ağaca sahip olması gerekmez.

| Zorunlu | Açıklama |
|---------|----------|
| `*.module.ts` | Modül kökünde; NestJS wiring |
| Tek domain | Bir modül = bir iş alanı (devices, firmware, partners, …) |

## Alt klasör ne zaman açılır?

| Klasör | Koşul | Örnek |
|--------|--------|--------|
| `controllers/` | **2+** controller | `devices.controller` + `admin-devices.controller` |
| `services/` | **2+** service | `devices.service` + `device-config.service` |
| `dto/` | En az bir DTO dosyası | `firmware.dto.ts`, `admin-device.dto.ts` |
| `schemas/` | En az bir Mongoose schema | `firmware-version.schema.ts` |
| `use-cases/` | Çok adımlı **orkestrasyon** | `DeployFirmwareUseCase` — CRUD için **açma** |
| `config/` | Modüle özel yapılandırma | `firmware-upload.config.ts` |
| `types/` | Paylaşılan tip/interface (DTO değil) | `firmware-upload.types.ts` |
| `utils/` | Saf yardımcı fonksiyonlar | `firmware-rollout.helper.ts` |

**Açma:** `repository/`, boş `use-cases/`, her modülde `config/` — gereksiz soyutlama.

## Modül tipleri (örnekler)

### Düz yapı — basit CRUD yeterli

Tek controller, tek service, az dosya. Alt klasör **zorunlu değil**.

```
cities/
├── cities.module.ts
├── cities.controller.ts
├── cities.service.ts
└── city.schema.ts
```

Örnekler: `cities`, `dashboard`, `assignments`, `animals`, `farms`, `ota`, `telemetry`

### Standart domain — admin + partner/çiftlik tarafı

```
partners/
├── partners.module.ts
├── partners.controller.ts       # partner tarafı (kökte kalabilir)
├── partners.service.ts
├── partner.schema.ts            # kökte veya schemas/ — modül içi tutarlı olsun
├── controllers/
│   └── admin-partners.controller.ts
├── services/
│   └── admin-partners.service.ts
└── dto/
    └── admin-partners.dto.ts
```

Örnekler: `partners`, `tickets`, `users`, `webhooks`, `audit-logs`, `system-settings`, `iot-gateways`, `config-profiles`

### Zengin domain — çok servis, upload, orkestrasyon

```
firmware/
├── firmware.module.ts
├── controllers/
│   └── admin-firmware.controller.ts
├── services/
│   ├── firmware.service.ts
│   ├── rollout.service.ts
│   └── firmware-storage.service.ts
├── use-cases/
│   └── deploy-firmware.use-case.ts   # sadece orkestrasyon
├── dto/
├── schemas/
├── config/
├── types/
└── utils/
```

Örnekler: `firmware`, `devices`

## Admin controller kalıbı

```typescript
@Controller('admin/devices')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Admin)
export class AdminDevicesController { … }
```

`RolesGuard` global `APP_GUARD` olarak kayıtlıdır (`app.module.ts`) — `@Roles()`/`@MinAdminRole()` metadata'sı yoksa no-op döner, bu yüzden controller'larda ayrıca belirtilmez.

Partner/çiftlik controller'ları modül kökünde veya `controllers/` altında; route prefix domain'e göre (`partners`, `devices`, …).

## Mimari kararlar (özet)

| Konu | Karar |
|------|--------|
| God module | Yok — `admin` modülü kaldırıldı |
| DeviceConfigService | `devices` domain'inde |
| Config profile | Sadece şablon (`config-profiles`) |
| Rollout | `firmware/services/rollout.service.ts` |
| Repository katmanı | Yok — Mongoose + `@Injectable()` service |
| RBAC modülü | Yok — `auth` + `users` yeterli |
| Use case | Sadece rollout, firmware deploy vb. orkestrasyon |

## ESLint / tipler

`@repo/types` içindeki const+type aynı isimli export'lar (`RolloutScheduleType`, `FirmwareUpdateStatus`) ESLint type-checked kurallarında bazen `error` tipi üretir. Firmware modülünde yerel sabitler kullan:

- `firmware/schemas/firmware-rollout.constants.ts`
- `firmware/schemas/firmware-version.constants.ts`

Yeni modül eklerken aynı sorun görülürse modül içi `*.constants.ts` tercih et.

## Yeni modül checklist

1. Domain adı = klasör adı (kebab-case: `iot-gateways`, `audit-logs`)
2. Kaç controller / service var? → tabloya göre klasör aç
3. Admin route gerekiyorsa `admin-*.controller.ts` aynı modülde
4. i18n: `messages.ts` + 5 dil JSON
5. `npx tsc --noEmit` (`apps/api`)

## Mevcut modülleri taşıma

Eski düz modüller (`farms`, `animals`, …) **zorla** alt klasöre bölünmez. Dosyaya dokunurken (yeni controller, yeni service) bu README'deki kurallara göre yapıyı genişlet.
