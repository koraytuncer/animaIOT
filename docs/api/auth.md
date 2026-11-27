# Auth Modülü — `/auth`

> Kod: `apps/api/src/modules/auth/` · Şema: `users`, `refreshtokens` ([database-schema.md](../database-schema.md))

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
`login`, `register`, `change-password` 5/dk.

**Farklı alan adlarında kurulum:** API ve paneller aynı sitenin alt alan adlarındaysa (`api.example.com` +
`app.example.com`) `AUTH_COOKIE_DOMAIN=.example.com` yeterlidir. Tamamen farklı sitelerdeyse
`AUTH_COOKIE_SAMESITE=none` (Secure zorunlu) gerekir; bu durumda CSRF savunması Origin denetimi ve özel başlığa dayanır.

**Önerilen CSP (panelleri sunan web sunucusunda başlık olarak):**

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' <API origin'i>;
  frame-ancestors 'none'; base-uri 'self'; form-action 'self'
```

Bu politika depoya **eklenmemiştir**: web panelindeki Lottie oynatıcı (`lottie-web`) ifade değerlendirmesi için
`eval` kullanır ve `script-src 'self'` altında kırılabilir. Önce `Content-Security-Policy-Report-Only` ile
deneyin; gerekiyorsa Lottie ifadelerini kapatın ya da o sayfaya özel gevşetin.

## Parola ve oturum güvenliği

- **Parola kuralları**: kayıt ve parola değişiminde 8–72 karakter (`RegisterDto`, `ChangePasswordDto`).
  Daha önce 6–7 karakterle açılmış hesaplar giriş yapmaya devam eder.
- **`POST /auth/change-password`** bireysel, partner (company) ve admin kullanıcıların tümü içindir.
  Mevcut parola yanlışsa `400 auth.error.invalidCurrentPassword`. Başarılı olduğunda kullanıcının
  **tüm refresh token'ları revoke edilir**, `users.passwordChangedAt` yazılır (bu andan önce üretilmiş
  access token'lar `JwtStrategy`'de reddedilir) ve çağıran istemci için yeni token çifti döner —
  istemci saklı token'larını yanıttakilerle değiştirmelidir. Dakikada 5 istek sınırı vardır.
- **E-posta ile parola sıfırlama (forgot password) yoktur** — sistemde mail gönderen servis bulunmuyor.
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
