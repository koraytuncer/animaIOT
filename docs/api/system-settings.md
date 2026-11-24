# System Settings Modülü — `/admin/settings`

> Kod: `apps/api/src/modules/system-settings/` · Şema: `systemsettings` ([database-schema.md](../database-schema.md))

Sistem geneli ayarlar + SMTP (e-posta) yapılandırması. Yalnızca admin paneli kullanır.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/admin/settings` | Admin | Sistem ayarlarını getirir |
| PUT | `/admin/settings` | Admin | Sistem ayarlarını günceller |
| GET | `/admin/settings/smtp` | Admin | SMTP yapılandırması (şifre maskelenmiş) |
| PUT | `/admin/settings/smtp` | Admin | SMTP yapılandırmasını günceller |
| POST | `/admin/settings/smtp/test` | Admin | Test e-postası gönderir |

## Notlar

- SMTP ayarları mail gönderen servisler tarafından runtime'da okunur — yeniden başlatma gerekmez.
- Mutasyonlar audit log'a düşer.

- SMTP parolası veritabanında **AES-256-GCM** ile şifreli saklanır (`SecretCryptoService`) ve hiçbir
  yanıtta dönmez — `GET` ve `PUT` yanıtlarında `********` maskesi görünür. `PUT` gövdesinde parola
  boş veya maske ise mevcut parola korunur.
- Yazma uçları `admin`/`superadmin` rolü ister.
