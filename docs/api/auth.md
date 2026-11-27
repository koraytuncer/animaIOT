# Auth Modülü — `/auth`

> Kod: `apps/api/src/modules/auth/` · Şema: `users`, `refreshtokens`, `passwordresettokens` ([database-schema.md](../database-schema.md))

Bireysel çiftçi kaydı ve tüm JWT tabanlı hesapların (bireysel + admin) giriş / token yaşam döngüsü.
Partner girişi ayrı uçtadır: [partners](partners.md) → `POST /partners/login`.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| POST | `/auth/register` | Public | Bireysel kullanıcı kaydı → `{ access_token, refresh_token?, user }` |
| POST | `/auth/login` | Public | E-posta + şifre girişi → `{ access_token, refresh_token?, user }` |
| POST | `/auth/refresh` | Public (refresh token) | Yeni token çifti (rotation). Token: cookie modunda httpOnly cookie, gövde modunda `{ refresh_token }` |
| POST | `/auth/logout` | Public (refresh token) | Sunulan refresh token'ı revoke eder; cookie modunda cookie'yi siler |
| POST | `/auth/change-password` | JWT | Parola değiştirir: `{ currentPassword, newPassword }` → `{ access_token, refresh_token? }` |
| POST | `/auth/forgot-password` | Public | Şifre sıfırlama bağlantısı e-postalar: `{ email }` → hesap olsun olmasın aynı başarı yanıtı (`data: null`) |
| POST | `/auth/reset-password` | Public (sıfırlama token'ı) | `{ token, password }` → yeni parola; tüm oturumlar kapanır (`data: null`, token dönmez) |
| GET | `/auth/me` | JWT | Oturum sahibinin profili |
| PATCH | `/auth/me` | JWT | Profil güncelleme |

## İş kuralları

- **Tek `token` alanı yoktur** — yanıt `access_token` (+ gövde modunda `refresh_token`) döner; cookie modunda
  refresh token gövdede yer almaz (aşağıya bakın).
- **Rotation + reuse detection** (`RefreshTokenService`): her refresh'te eski token geçersizleşir;
  kullanılmış (rotate edilmiş) bir token tekrar gelirse ailenin tamamı revoke edilir.
  Rotation işlemi **transaction** içinde çalışır.
- `refreshtokens` koleksiyonu TTL index ile otomatik temizlenir.
- `users` tek koleksiyonda üç hesap tipini tutar: `individual | company | admin`
  (admin rolleri: `superadmin | admin | support | observer`).
- İstemci tarafı: 401'de sessiz refresh → refresh token geçersizse logout. Tüm istemciler paylaşımlı
  `@repo/http` çekirdeğini kullanır ([packages.md](../packages.md)).
- Yol ve başlık sabitleri (`AUTH_ROUTES`, `AUTH_SESSION_HEADER`, parola sınırları) `@repo/types`'tadır.

## İki taşıma modu: cookie (tarayıcı) ve gövde (mobil / API istemcisi)

İstek **`x-auth-session: user | partner | admin`** başlığını taşıyorsa backend **cookie moduna** geçer;
başlık yoksa klasik **gövde modu** çalışır. İkisi de aynı `RefreshTokenService`'i (rotation, reuse detection,
atomik sahiplenme) kullanır.

| | Cookie modu (web, admin) | Gövde modu (mobil, API istemcisi) |
|---|---|---|
| Başlık | `x-auth-session: <oturum>` | — |
| Refresh token nerede | httpOnly cookie `animaiot_rt_<oturum>` (JS göremez) | İstemcide (mobil: SecureStore) |
| Giriş / kayıt / parola değişimi yanıtı | `{ access_token, ... }` + `Set-Cookie` | `{ access_token, refresh_token, ... }` |
| `POST /auth/refresh` gövdesi | boş (cookie okunur; gövdedeki token **yok sayılır**) | `{ refresh_token }` |
| `POST /auth/logout` gövdesi | boş (cookie okunur ve silinir) | `{ refresh_token }` |
| Access token | Yalnızca bellekte; sayfa yenilenince ilk istekte cookie ile yeniden alınır | SecureStore |

**Cookie özellikleri:** `HttpOnly`; `Secure` (production'da ya da `AUTH_COOKIE_SECURE=true`); `SameSite=Strict`
(`AUTH_COOKIE_SAMESITE` ile `lax` / `none`); `Path=/api/auth`; ömür `JWT_REFRESH_EXPIRES_DAYS`; isteğe bağlı
`Domain` (`AUTH_COOKIE_DOMAIN`). Oturum türü başına ayrı cookie vardır, çünkü web'de bireysel ve partner
oturumları aynı origin'de yaşar ve admin geliştirmede aynı host'u paylaşır.

**CSRF savunması (cookie modu):** (1) `SameSite`, (2) basit olmayan özel başlık (`x-auth-session`) — tarayıcı
önce CORS preflight yapar, (3) `refresh` ve `logout` uçlarında `Origin` başlığı `CORS_ORIGINS` listesine karşı
doğrulanır (403 `auth.error.untrustedOrigin`). Production'da paneller aynı origin'den sunulsa bile o origin
`CORS_ORIGINS`'te yer almalıdır; `CORS_ORIGINS` boşsa cookie modu production'da reddedilir.

**Hata durumları:** cookie yok / süresi dolmuş / bilinmeyen token → 401 `auth.error.invalidRefreshToken`;
daha önce kullanılmış token → 401 `auth.error.refreshTokenReused` (kullanıcının tüm oturumları kapanır). Cookie
modunda bu 401'lerde cookie de silinir.

**Hız sınırı:** `refresh` ve `logout` 30/dk (cookie modunda her sayfa yüklemesi bir yenileme yapar);
`login`, `register`, `change-password`, `forgot-password`, `reset-password` 5/dk (IP başına).

**Farklı alan adlarında kurulum:** API ve paneller aynı sitenin alt alan adlarındaysa (`api.example.com` +
`app.example.com`) `AUTH_COOKIE_DOMAIN=.example.com` yeterlidir. Tamamen farklı sitelerdeyse
`AUTH_COOKIE_SAMESITE=none` (Secure zorunlu) gerekir; bu durumda CSRF savunması Origin denetimi ve özel başlığa dayanır.

**CSP ve güvenlik başlıkları (panelleri sunan Caddy):** web ve admin statik dosyaları Caddy ile sunulur
(`apps/web/Caddyfile`, `apps/admin/Caddyfile`; Docker imajı `caddy:2-alpine`). Statik `handle` bloğu şu başlıkları
ekler — `/api/*` yanıtlarına dokunulmaz, onları API'nin `helmet`'i belirler:

```
Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none';
  frame-ancestors 'none'; base-uri 'self'; form-action 'self'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
```

- `connect-src 'self'` yeterlidir: paneller API'yi aynı origin'deki `/api`'den çağırır (Caddy proxy'ler; SSE dahil).
  API ayrı bir origin'den sunulursa o origin `connect-src`'ye eklenmelidir.
- CSP şimdilik **yalnız raporlama** modundadır (hiçbir şeyi engellemez). Web panelindeki Lottie oynatıcı
  (`react-lottie` → `lottie-web`) ifade değerlendirmesi için `eval` kullanabilir ve `script-src 'self'` altında
  kırılabilir. `report-uri` / rapor toplayıcı uç yoktur — ihlaller tarayıcı konsolunda görünür.
- **Zorunlu moda geçiş:** production'da giriş/kayıt (Lottie) dahil sayfalarda konsolda CSP ihlali görülmediği
  doğrulanınca Caddyfile'larda başlık adı `Content-Security-Policy` yapılır. Lottie ihlal üretirse ifadeler
  kapatılır ya da (son çare) `script-src`'ye `'unsafe-eval'` eklenir.
- `X-Frame-Options: DENY` zorunludur (paneller iframe'e gömülmez); `frame-ancestors` raporlama modunda uygulanmaz.

## Parola ve oturum güvenliği

- **Parola kuralları**: kayıt ve parola değişiminde 8–72 karakter (`RegisterDto`, `ChangePasswordDto`).
  Daha önce 6–7 karakterle açılmış hesaplar giriş yapmaya devam eder.
- **`POST /auth/change-password`** bireysel, partner (company) ve admin kullanıcıların tümü içindir.
  Mevcut parola yanlışsa `400 auth.error.invalidCurrentPassword`. Başarılı olduğunda kullanıcının
  **tüm refresh token'ları revoke edilir**, `users.passwordChangedAt` yazılır (bu andan önce üretilmiş
  access token'lar `JwtStrategy`'de reddedilir) ve çağıran istemci için yeni token çifti döner —
  istemci saklı token'larını yanıttakilerle değiştirmelidir. Dakikada 5 istek sınırı vardır.
- **E-posta ile parola sıfırlama** — aşağıdaki bölüme bakın.
- **Refresh rotation yarışı**: token, transaction içinde `{ _id, revokedAt: null }` koşuluyla atomik
  sahiplenilir; aynı token'la eş zamanlı gelen ikinci istek reuse sayılır ve tüm oturumlar kapanır.
- **Askıya alınan partner**: `JwtStrategy` ve refresh rotation, company hesaplarında partner
  durumunu kontrol eder; aktif olmayan partnerin kullanıcıları `401 partners.error.suspended` alır.
- **Giriş**: kullanıcı bulunamasa da sabit maliyetli bcrypt karşılaştırması yapılır (zamanlama sızıntısı
  yok); pasif hesaplar reddedilir; başarılı girişte `users.lastLoginAt` yazılır.
- **JWT**: imza algoritması `HS256` olarak sabittir (imzalama ve doğrulama).
- **İlk süper admin**: `INITIAL_ADMIN_EMAIL` / `INITIAL_ADMIN_PASSWORD` tanımlıysa ve sistemde hiç
  süper admin yoksa API açılışında oluşturulur (`InitialAdminService`). Demo seed hesapları
  (`admin@animaiot.com` vb.) production'da oluşturulmaz.

## Şifremi unuttum (e-posta ile parola sıfırlama)

Bireysel, partner (company) ve admin hesaplarının tümü aynı iki ucu kullanır (`PasswordResetService`).

1. **`POST /auth/forgot-password`** `{ email }` — hesap varsa ve aktifse 32 baytlık rastgele bir token üretilir;
   `passwordresettokens` koleksiyonuna yalnızca **SHA-256 hash'i** yazılır (`expiresAt` TTL index'iyle otomatik
   silinir). Kullanıcının önceki bekleyen bağlantıları silinir — yalnızca son bağlantı geçerlidir. Yanıt her
   durumda aynıdır (`auth.success.passwordResetRequested`): hesap yok / pasif / SMTP kapalı / mail hatası
   istemciye **yansımaz** (hesap varlığı sızdırılmaz). Mail gönderimi yanıtı beklemez (SMTP gecikmesi yanıt
   süresinden hesabın varlığını açık etmesin diye). Aynı hesaba 1 dakika içinde ikinci bağlantı gönderilmez.
2. Mail, isteğin diliyle (`x-lang`; `tr, en, az, es, ru, de`) hazırlanır (`i18n/<dil>/mail.json`) ve
   bağlantı hesap türüne göre ilgili panele gider (yollar `@repo/types` → `RESET_PASSWORD_PATHS`):

   | Hesap | Bağlantı |
   |-------|----------|
   | `individual` | `WEB_APP_URL` + `/reset-password?token=…` |
   | `company` (partner) | `WEB_APP_URL` + `/partner/reset-password?token=…` |
   | `admin` | `ADMIN_APP_URL` + `/reset-password?token=…` |

3. **`POST /auth/reset-password`** `{ token, password }` — parola 8–72 karakter (`PASSWORD_MIN_LENGTH` /
   `PASSWORD_MAX_LENGTH`). Token transaction içinde `{ tokenHash, usedAt: null, expiresAt > şimdi }` koşuluyla
   **atomik olarak tüketilir** (tek kullanımlık; eş zamanlı ikinci kullanım reddedilir). Ardından parola yazılır,
   `users.passwordChangedAt` güncellenir (eski access token'lar `JwtStrategy`'de reddedilir), kullanıcının **tüm
   refresh token'ları revoke edilir** ve bekleyen diğer sıfırlama bağlantıları da geçersizleşir. Yeni token
   dönmez — kullanıcı yeni parolasıyla giriş yapar. Geçersiz / kullanılmış / süresi dolmuş token veya pasif
   hesap: `400 auth.error.invalidResetToken`.

**SMTP:** mail, admin panelindeki SMTP ayarlarıyla gönderilir ([system-settings](system-settings.md)).
SMTP yapılandırılmamışsa istek yine başarılı döner, uyarı loglanır; `NODE_ENV≠production` iken sıfırlama
bağlantısı geliştirme kolaylığı için API loguna yazılır (production'da asla).

**Ortam değişkenleri:**

| Değişken | Varsayılan | Açıklama |
|----------|------------|----------|
| `WEB_APP_URL` | `http://localhost:5173` | Bireysel + partner bağlantılarının web paneli adresi |
| `ADMIN_APP_URL` | `http://localhost:5174` | Admin bağlantılarının admin paneli adresi |
| `PASSWORD_RESET_TOKEN_TTL_MINUTES` | `60` | Bağlantının geçerlilik süresi (dakika) |

Production'da `WEB_APP_URL` / `ADMIN_APP_URL` tanımsızsa API açılışta uyarı loglar (bağlantılar `localhost`'a işaret eder).

**İstemciler:** `@repo/http` → `authApi.forgotPassword()` / `authApi.resetPassword()`; formlar `@repo/ui` →
`ForgotPasswordForm`, `ResetPasswordForm`. Web: `/forgot-password`, `/reset-password`,
`/partner/forgot-password`, `/partner/reset-password`; admin: `/forgot-password`, `/reset-password`; mobil:
`/forgot-password` (yeni parola, maildeki web bağlantısında belirlenir).
