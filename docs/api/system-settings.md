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
| POST | `/admin/settings/smtp/test` | Admin | **Kayıtlı** SMTP ayarlarıyla isteği yapan adminin e-posta adresine test maili gönderir |

## Notlar

- **Mail gönderimi gerçek:** `MailService` (`apps/api/src/modules/mail/`, nodemailer) SMTP ayarlarını her
  gönderimde `smtpsettings`'ten okur — yeniden başlatma gerekmez. Kullanan akışlar: SMTP testi ve
  [şifremi unuttum](auth.md#şifremi-unuttum-e-posta-ile-parola-sıfırlama) maili.
- Gönderim için en az `host` ve `fromAddress` dolu olmalı; `user` boşsa kimlik doğrulama yapılmaz.
- **SSL/TLS kutusu** "şifreli bağlantı zorunlu" anlamındadır: port `465`'te doğrudan TLS, diğer portlarda
  (`587` vb.) STARTTLS zorunlu tutulur. Kapalıysa sunucu destekliyorsa STARTTLS yine kullanılır ama zorunlu
  değildir. Bağlantı zaman aşımı 10 sn.
- Test ucu hataları: ayar eksik → `400 admin.settings.error.smtpNotConfigured`; sunucu/kimlik/TLS hatası →
  `400 admin.settings.error.smtpTestFailed` (ayrıntı yalnızca API loguna yazılır). Formdaki kaydedilmemiş
  değişiklikler test edilmez — önce **Kaydet**.
- Mutasyonlar audit log'a düşer.

- SMTP parolası veritabanında **AES-256-GCM** ile şifreli saklanır (`SecretCryptoService`) ve hiçbir
  yanıtta dönmez — `GET` ve `PUT` yanıtlarında `********` maskesi görünür. `PUT` gövdesinde parola
  boş veya maske ise mevcut parola korunur.
- Yazma uçları `admin`/`superadmin` rolü ister.
