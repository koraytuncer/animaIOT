# Firma Auth Feature

## Amaç

**Kurumsal (company)** kullanıcı kayıt, giriş ve profil onboarding. Bireysel auth'tan tamamen ayrı namespace ve `firmaHttp` client.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Firma Settings](../firma-settings/README.md) | Onboarding profil tamamlama |
| [Firma Devices](../firma-devices/README.md) | Giriş sonrası hedef |
| [API Firms](../../../../api/src/modules/firms/README.md) | `/firms/register`, `/firms/login` |

## Route'lar

| Path | Container |
|------|-----------|
| `/firma/login` | `FirmaLoginContainer` |
| `/firma/register` | `FirmaRegisterContainer` |
| `/firma/onboarding` | `FirmaOnboardingContainer` |

## Klasör Yapısı

```
firma-auth/
├── containers/
│   ├── FirmaLoginContainer.tsx
│   ├── FirmaRegisterContainer.tsx
│   └── FirmaOnboardingContainer.tsx
├── components/FirmaLoginForm.tsx, FirmaRegisterForm.tsx
├── hooks/useFirmaAuth.ts, useFirmaAuthMutations.ts
├── services/firmaAuthService.ts
├── schemas/firmaAuthSchema.ts
└── types/firmaTypes.ts
```

## Akış

```mermaid
flowchart TD
  REG[POST /firms/register] --> P[status: pending]
  LOGIN[POST /firms/login] --> RP{Profil tam mı?}
  RP -->|Hayır| OB[FirmaOnboardingContainer]
  OB --> PUT[PUT /firms/me/settings]
  PUT --> DEV[/firma/devices]
  RP -->|Evet| DEV
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `login` | `POST` | `/api/firms/login` |
| `register` | `POST` | `/api/firms/register` |

Login/register yanıtı: `{ access_token, refresh_token, user }` — `firmaHttp` 401'de `/api/auth/refresh` kullanır.

Onboarding profil güncelleme: [Firma Settings](../firma-settings/README.md) `PUT /firms/me/settings`

## Ana Bileşenler

- **FirmaLoginForm** / **FirmaRegisterForm** — i18n `firma` namespace
- **FirmaOnboardingContainer** — eksik profil alanları, geçiş animasyonu
- **firmaAuthStore** — `access_token` + `refresh_token` ayrı store (`firmaHttp` client)

## Koruma

- `ProtectedFirmaRoute` — firma JWT yoksa `/firma/login`
- `RequireFirmaProfile` — `isFirmaProfileIncomplete` → `/firma/onboarding`

## İş Kuralları

- `firmaHttp` client bireysel `http`'den ayrıdır.
- Kayıt sonrası admin onayı gerekebilir (`FirmaStatus.Pending`).
