# Firma Auth Feature

## Amaç

**Kurumsal (company)** kullanıcı girişi ve profil onboarding. Bireysel auth'tan tamamen ayrı namespace ve `firmaHttp` client.

> **Not:** Firma self-registration kaldırıldı. Firmalar yalnızca **admin paneli** üzerinden oluşturulur (`POST /admin/firms`). Firma, admin'in verdiği e-posta + geçici şifre ile giriş yapıp onboarding wizard'ında profilini tamamlar.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Firma Settings](../firma-settings/README.md) | Onboarding profil tamamlama |
| [Firma Devices](../firma-devices/README.md) | Giriş sonrası hedef |
| [API Firms](../../../../api/src/modules/firms/README.md) | `/firms/login`, `/firms/me/settings` |

## Route'lar

| Path | Container |
|------|-----------|
| `/firma/login` | `FirmaLoginContainer` |
| `/firma/onboarding` | `FirmaOnboardingContainer` |

## Klasör Yapısı

```
firma-auth/
├── containers/
│   ├── FirmaLoginContainer.tsx
│   └── FirmaOnboardingContainer.tsx
├── components/FirmaLoginForm.tsx
├── hooks/useFirmaAuth.ts, useFirmaAuthMutations.ts
├── services/firmaAuthService.ts
├── schemas/firmaAuthSchema.ts, firmaOnboardingSchema.ts
└── types/firmaTypes.ts
```

## Akış

```mermaid
flowchart TD
  ADMIN[Admin: POST /admin/firms] --> A[status: active + company user]
  LOGIN[POST /firms/login] --> RP{Profil tam mı?}
  RP -->|Hayır| OB[FirmaOnboardingContainer]
  OB --> PUT[PUT /firms/me/settings]
  PUT --> DEV[/firma/devices]
  RP -->|Evet| DEV
```

Onboarding wizard'ında **Vergi No, Vergi Dairesi, Şehir, İlçe** zorunludur (Şehir/İlçe bireysel çiftlik ekranıyla aynı `cityId`/`districtId` taksonomisini kullanır). Bu alanlar dolmadan firma devam edemez.

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `login` | `POST` | `/api/firms/login` |

Login yanıtı: `{ access_token, refresh_token, firma }` — `firmaHttp` 401'de `/api/auth/refresh` kullanır.

Onboarding profil güncelleme: [Firma Settings](../firma-settings/README.md) `PUT /firms/me/settings`

## Ana Bileşenler

- **FirmaLoginForm** — i18n `firma` namespace
- **FirmaOnboardingContainer** — zorunlu profil alanları (`firmaOnboardingSchema`) + `FarmLocationFields` + geçiş animasyonu
- **firmaAuthStore** — `access_token` + `refresh_token` ayrı store (`firmaHttp` client)

## Koruma

- `ProtectedFirmaRoute` — firma JWT yoksa `/firma/login`
- `RequireFirmaProfile` — `isFirmaProfileIncomplete` → `/firma/onboarding`

## İş Kuralları

- `firmaHttp` client bireysel `http`'den ayrıdır.
- Admin oluşturduğu firma doğrudan `FirmaStatus.Active` başlar; onay adımı yoktur.
