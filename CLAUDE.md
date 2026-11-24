# AnimaIOT

Hayvancılık IoT monorepo: NestJS API (`apps/api`), çiftçi/partner web (`apps/web`), admin (`apps/admin`), Expo mobile (`apps/mobile`), cihaz simülatörü (`apps/simulator`). Paylaşımlı paketler: `@repo/types` (API sözleşmesi), `@repo/http` (HTTP + oturum + auth API), `@repo/ui` (bileşenler + uygulama iskeleti + tema), `@repo/config` (tsconfig + ESLint) — detay `docs/packages.md`. Web/admin/mobilin birlikte kullandığı kod uygulama içinde kopyalanmaz, önce pakete eklenir.

İnsan dokümantasyonu `docs/` altındadır (`architecture.md`, `database-schema.md`, `api/`, `panels/`). `.claude/docs/` yalnızca oturum/plan çıktısıdır — kalıcı bilgi oraya değil `docs/`a gider.

Çalıştırma ve app detayları için ilgili `apps/*/README.md` dosyalarına bak; burada yalnızca koddan kolay çıkmayan gotchalar ve yönlendirmeler var.

## Gotchalar

### Auth
- Web/admin **cookie modu**: istekler `x-auth-session: user | partner | admin` taşır; refresh token httpOnly cookie'de, access token yalnızca bellekte, localStorage'da sadece profil. Token'ı storage'a yazma.
- Mobil **gövde modu**: başlık yok; `{ access_token, refresh_token, user }` gövdede gelir, SecureStore'da saklanır.
- İstemci: `@repo/http` (`createWebSession` / `createHttpClient` + `createAuthStore`). 401'de sessiz refresh; yalnızca sunucu refresh'i reddederse logout (ağ hatası/429/5xx oturumu kapatmaz).
- Yol/başlık/parola sabitleri `@repo/types`'tan (`AUTH_ROUTES`, `AUTH_SESSION_HEADER`, `PASSWORD_MIN_LENGTH`) — string olarak tekrar yazma.
- Refresh rotate, assignment, rollout, cihaz/user silme gibi işlemler MongoDB transaction ister → replica set zorunlu (`apps/api/README.md`).

### Formlar
- Dialog/sheet formlarında `form.reset()` **açılırken** (`useEffect` + `open`); kapanışta değil. Referans: `AnimalFormDialog`, `DeviceFormDialog`.

### API modülleri
- Konum: `apps/api/src/modules/<domain>/`
- Klasör derinliği karmaşıklığa göre ölçeklenir — her modül firmware ile aynı ağaca sahip olmak zorunda değil; basit CRUD düz kalabilir.
- Admin route'ları aynı domain'de `controllers/admin-*.controller.ts`.
- Detay: [apps/api/src/modules/README.md](apps/api/src/modules/README.md)

### Dil ve i18n
- Kod/değişkenler İngilizce; yorumlar Türkçe; kullanıcıya görünen metinler i18n üzerinden (hardcoded UI string yok).
- Web ve mobil: tr, en, az, es, ru, de. Admin sabit `tr` (bilinçli karar — i18n'e çevrilmez) (`x-lang: tr`). API ayrıca `de`; mesajlar `MESSAGES` key → filter/interceptor çevirisi.
- Yeni string veya API mesajı eklediğinde i18n skill'ini uygula (aşağıda).

### UI
- shadcn/ui (New York) + Tailwind v4 + OKLCH semantic token'lar; Lucide. Çevreleyen kodun comment/style yoğunluğuna uy.
- Hardcoded renk (`text-green-500`, hex/rgb) kullanma — token'lar `packages/ui/src/styles/index.css` (web/admin import eder; uygulamaya özel token'lar kendi `src/index.css`'inde).
- Detay: ui-conventions skill (aşağıda).

### Docs
- Yeni endpoint / modül / panel sayfası → ilgili `docs/` dosyası aynı PR'da güncellenir.

## Skills (progressive disclosure)

Gerektiğinde ilgili skill dosyasını oku — hepsini önceden yükleme:

| Skill | Ne zaman |
|-------|----------|
| [.claude/skills/i18n/SKILL.md](.claude/skills/i18n/SKILL.md) | UI string, API mesajı, namespace/dil |
| [.claude/skills/ui-conventions/SKILL.md](.claude/skills/ui-conventions/SKILL.md) | Yeni sayfa, form, bileşen, tema |
| [.claude/skills/verify/SKILL.md](.claude/skills/verify/SKILL.md) | Commit / PR öncesi doğrulama |
