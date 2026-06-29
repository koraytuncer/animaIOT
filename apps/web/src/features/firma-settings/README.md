# Firma Settings Feature

## Amaç

Firma **profil ve ayarlar**: iletişim bilgileri, vergi, webhook URL, salt okunur API key. Onboarding akışında da kullanılır.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Firma Auth](../firma-auth/README.md) | `FirmaOnboardingContainer` profil tamamlama |
| [API Firms](../../../../api/src/modules/firms/README.md) | `GET /firms/me`, `PUT /firms/me/settings` |
| [Admin Firms](../../../admin/src/features/firms/README.md) | Onay, API key yenileme |

## Route

| Path | Container |
|------|-----------|
| `/firma/settings` | `FirmaSettingsContainer` |

Sidebar: "Hesap" (`nav.account`)

## Klasör Yapısı

```
firma-settings/
├── containers/FirmaSettingsContainer.tsx
├── hooks/useFirmaSettings.ts
├── services/firmaSettingsService.ts
├── schemas/firmaSettingsSchema.ts
└── utils/firmaProfile.ts    # isFirmaProfileIncomplete
```

## Akış

```mermaid
flowchart TD
  OB[FirmaOnboarding] --> UP[update settings]
  SC[FirmaSettingsContainer] --> GET[GET /firms/me]
  SC --> PUT[PUT /firms/me/settings]
  RFP[RequireFirmaProfile] --> INC[isFirmaProfileIncomplete]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getMe` | `GET` | `/api/firms/me` |
| `update` | `PUT` | `/api/firms/me/settings` |

**Profil alanları (`FirmaSettingsInput`):** `name`, `phone`, `taxNumber`, `taxOffice`, `contactName`, `city`, `country`, `website`, `billingAddress`, `webhookUrl`

## Ana Bileşenler

- **FirmaSettingsContainer** — düzenlenebilir form + salt okunur email/API key
- **isFirmaProfileIncomplete** — zorunlu alan kontrolü (onboarding guard)
- **ReadonlyField** — kopyala butonlu alanlar

## İş Kuralları

- API key yalnızca görüntülenir; yenileme admin panelinde.
- Eksik profil → `/firma/onboarding` yönlendirmesi.
- i18n: `firma` namespace (`settings.*`)
