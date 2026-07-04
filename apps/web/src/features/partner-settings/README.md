# Partner Settings Feature

## Amaç

Partner **profil ve ayarlar**: iletişim bilgileri, vergi, webhook URL, salt okunur API key. Onboarding akışında da kullanılır.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Partner Auth](../partner-auth/README.md) | `PartnerOnboardingContainer` profil tamamlama |
| [API Partners](../../../../api/src/modules/partners/README.md) | `GET /partners/me`, `PUT /partners/me/settings` |
| [Admin Partners](../../../admin/src/features/partners/README.md) | Onay, API key yenileme |

## Route

| Path | Container |
|------|-----------|
| `/partner/settings` | `PartnerSettingsContainer` |

Sidebar: "Hesap" (`nav.account`)

## Klasör Yapısı

```
partner-settings/
├── containers/PartnerSettingsContainer.tsx
├── hooks/usePartnerSettings.ts
├── services/partnerSettingsService.ts
├── schemas/partnerSettingsSchema.ts
└── utils/partnerProfile.ts    # isPartnerProfileIncomplete
```

## Akış

```mermaid
flowchart TD
  OB[PartnerOnboarding] --> UP[update settings]
  SC[PartnerSettingsContainer] --> GET[GET /partners/me]
  SC --> PUT[PUT /partners/me/settings]
  RFP[RequirePartnerProfile] --> INC[isPartnerProfileIncomplete]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getMe` | `GET` | `/api/partners/me` |
| `update` | `PUT` | `/api/partners/me/settings` |

**Profil alanları (`PartnerSettingsInput`):** `name`, `phone`, `taxNumber`, `taxOffice`, `contactName`, `city`, `country`, `website`, `billingAddress`, `webhookUrl`

## Ana Bileşenler

- **PartnerSettingsContainer** — düzenlenebilir form + salt okunur email/API key
- **isPartnerProfileIncomplete** — zorunlu alan kontrolü (onboarding guard)
- **ReadonlyField** — kopyala butonlu alanlar

## İş Kuralları

- API key yalnızca görüntülenir; yenileme admin panelinde.
- Eksik profil → `/partner/onboarding` yönlendirmesi.
- i18n: `partner` namespace (`settings.*`)
