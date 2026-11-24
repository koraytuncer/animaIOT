---
name: i18n
description: AnimaIOT i18n — yeni UI string veya API mesajı eklerken çeviri dosyalarını güncelle; hardcoded string yasak.
---

# i18n (zorunlu takım kuralı)

Kullanıcıya görünen her metin çeviri dosyasından gelir. Özellik "bitmiş" sayılmaz; i18n tamamlanmadan commit/PR yapılmaz.

## Frontend (react-i18next)

- Konum: `apps/web/src/core/i18n/locales/<dil>/<namespace>.json`
- Diller: tr, en, az, es, ru, de (admin panel sabit `tr` — locale ağacı yok)
- Namespace örnekleri: common, auth, farms, animals, devices, dashboard
- Bileşende: `useTranslation` → `t('key')`
- Hook dışı (schema/util): `i18n.t('namespace:key')`
- Tarih: `getDateLocale()` (`@/core/i18n/dateLocale`)
- Yeni dil: `locales/<kod>/` + `config.ts` + `public/flags/`

## Backend (nestjs-i18n)

- Konum: `apps/api/src/i18n/<dil>/<namespace>.json`
- Diller: tr, en, az, es, ru, de
- Namespace örnekleri: common, auth, farms, animals, devices, assignments, validation
- Kullanıcıya dönen mesajlar `MESSAGES` üzerinden i18n key; çeviri `AllExceptionsFilter` / `TransformInterceptor`
- İstemci `x-lang` gönderir
- Yeni dil: `i18n/<kod>/` JSON'ları — kod değişikliği gerekmez

## Commit öncesi kontrol

1. Yeni kullanıcıya görünen string var mı? → key oluştur
2. Web/mobil için 6 dil dosyasına yazıldı mı? (`en` boş bırakılmaz)
3. Backend mesajı eklendiyse → `messages.ts` key + ilgili dil JSON'ları
4. Hardcoded Türkçe/İngilizce UI string kalmadı mı? (grep)

Typecheck ve diğer doğrulama için `verify` skill'ine bak.
