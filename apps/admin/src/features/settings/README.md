# Settings Feature

## Amaç

**Sistem ayarları**: genel platform parametreleri ve SMTP/e-posta yapılandırması.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [API Admin — Settings](../../../../api/src/modules/admin/README.md#sistem-ayarları) | `/admin/settings` |

## Route

| Path | Container |
|------|-----------|
| `/settings` | `SettingsContainer` |

## Klasör Yapısı

```
settings/
├── containers/SettingsContainer.tsx
├── components/GeneralSettingsForm.tsx, SmtpSettingsForm.tsx
├── hooks/useSettings.ts
├── services/settingsService.ts
├── schemas/settingsSchema.ts
└── types/settingsTypes.ts
```

## Akış

```mermaid
flowchart TD
  SC[SettingsContainer] --> T{Tab}
  T -->|Genel| G[GeneralSettingsForm]
  T -->|SMTP| S[SmtpSettingsForm]
  G --> PUT1[PUT /admin/settings]
  S --> PUT2[PUT /admin/settings/smtp]
  S --> TEST[POST /admin/settings/smtp/test]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getSettings` | `GET` | `/api/admin/settings` |
| `updateSettings` | `PUT` | `/api/admin/settings` |
| `getSmtp` | `GET` | `/api/admin/settings/smtp` |
| `updateSmtp` | `PUT` | `/api/admin/settings/smtp` |
| `testSmtp` | `POST` | `/api/admin/settings/smtp/test` |

## Ana Bileşenler

- **SettingsContainer** — tab switcher (Genel / E-posta)
- **GeneralSettingsForm** — platform adı, bakım modu vb.
- **SmtpSettingsForm** — host, port, kullanıcı, test butonu

## İş Kuralları

- SMTP şifreleri maskelenmiş dönebilir; güncellemede boş bırakılırsa değişmez.
- Test e-postası mevcut SMTP ayarlarıyla gönderilir.
