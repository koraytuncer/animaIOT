# Partner Auth Feature

## Amaç

**Kurumsal (company)** kullanıcı girişi ve profil onboarding. Bireysel auth'tan tamamen ayrı namespace ve `partnerHttp` client.

> **Not:** Partner self-registration kaldırıldı. Partnerler yalnızca **admin paneli** üzerinden oluşturulur (`POST /admin/partners`). Partner, admin'in verdiği e-posta + geçici şifre ile giriş yapıp onboarding wizard'ında profilini tamamlar.

## Bağlı Modüller

| Modül                                                          | İlişki                                     |
| -------------------------------------------------------------- | ------------------------------------------ |
| [Partner Settings](../partner-settings/README.md)              | Onboarding profil tamamlama                |
| [Partner Devices](../partner-devices/README.md)                | Giriş sonrası hedef                        |
| [API Partners](../../../../api/src/modules/partners/README.md) | `/partners/login`, `/partners/me/settings` |

## Route'lar

| Path                  | Container                    |
| --------------------- | ---------------------------- |
| `/partner/login`      | `PartnerLoginContainer`      |
| `/partner/onboarding` | `PartnerOnboardingContainer` |
| `/partner/forgot-password` | `PartnerForgotPasswordContainer` |
| `/partner/reset-password?token=…` | `PartnerResetPasswordContainer` — company hesaplarının maildeki bağlantısı |

## Klasör Yapısı

```
partner-auth/
├── containers/
│   ├── PartnerLoginContainer.tsx
│   └── PartnerOnboardingContainer.tsx
├── components/PartnerLoginForm.tsx
├── hooks/usePartnerAuth.ts, usePartnerAuthMutations.ts
├── services/partnerAuthService.ts
├── schemas/partnerAuthSchema.ts, partnerOnboardingSchema.ts
└── types/partnerTypes.ts
```

## Akış

```mermaid
flowchart TD
  ADMIN[Admin: POST /admin/partners] --> A[status: active + company user]
  LOGIN[POST /partners/login] --> RP{Profil tam mı?}
  RP -->|Hayır| OB[PartnerOnboardingContainer]
  OB --> PUT[PUT /partners/me/settings]
  PUT --> DEV[/partner/devices]
  RP -->|Evet| DEV
```

Onboarding wizard'ında **Vergi No, Vergi Dairesi, Şehir, İlçe** zorunludur (Şehir/İlçe bireysel çiftlik ekranıyla aynı `cityId`/`districtId` taksonomisini kullanır). Bu alanlar dolmadan partner devam edemez.

## API Eşlemesi

| Servis metodu | HTTP   | Endpoint              |
| ------------- | ------ | --------------------- |
| `login`       | `POST` | `/api/partners/login` |

Login yanıtı: `{ access_token, refresh_token, partner }` — `partnerHttp` 401'de `/api/auth/refresh` kullanır.

Onboarding profil güncelleme: [Partner Settings](../partner-settings/README.md) `PUT /partners/me/settings`

## Ana Bileşenler

- **PartnerLoginForm** — i18n `partner` namespace
- **PartnerOnboardingContainer** — zorunlu profil alanları (`partnerOnboardingSchema`) + `FarmLocationFields` + geçiş animasyonu
- **partnerAuthStore** — `access_token` + `refresh_token` ayrı store (`partnerHttp` client)

## Koruma

- `ProtectedPartnerRoute` — partner JWT yoksa `/partner/login`
- `RequirePartnerProfile` — `isPartnerProfileIncomplete` → `/partner/onboarding`

## İş Kuralları

- `partnerHttp` client bireysel `http`'den ayrıdır.
- Admin oluşturduğu partner doğrudan `PartnerStatus.Active` başlar; onay adımı yoktur.
