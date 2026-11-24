---
name: verify
description: AnimaIOT commit/PR öncesi doğrulama — typecheck, i18n, docs senkronu.
---

# Verify

İşin kapsamına göre uygula; her maddeyi körü körüne çalıştırmak zorunda değilsin.

## Typecheck

Dokunduğun app'lerde:

```bash
# örnek — workspace root'tan ilgili paket
npx tsc --noEmit -p apps/api
npx tsc --noEmit -p apps/web
npx tsc --noEmit -p apps/admin
```

Mobile/simulator değiştiyse ilgili `tsconfig` ile aynı mantık.

## i18n

UI string veya API mesajı değiştiyse [.claude/skills/i18n/SKILL.md](../i18n/SKILL.md) kontrol listesini uygula. Hardcoded kullanıcı metni için grep.

## Docs

- Endpoint/modül → `docs/api/<modül>.md`
- Şema → `docs/database-schema.md`
- Panel sayfa/akış → `docs/panels/*.md`

## Mimari uyum

API modül klasör kuralları: [apps/api/src/modules/README.md](../../../apps/api/src/modules/README.md). Auth yanıt şekli ve replica set için kök `CLAUDE.md` gotchalarına bak.
