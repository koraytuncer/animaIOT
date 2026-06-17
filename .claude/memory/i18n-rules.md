---
name: i18n-rules
description: i18n zorunlu kural — her yeni ozellikte ceviri dosyalari guncellenmeden kod tamamlanmaz
metadata:
  type: feedback
---

Her yeni ozellik, modul veya degisiklikte ceviri dosyalari MUTLAKA guncellenir. Kod tamamlanmadan once kontrol listesi uygulanir:
1. Yeni kullaniciya gorunen string var mi? → i18n key olustur
2. Tum 5 dil dosyasina eklendi mi? (tr, en, az, es, ru)
3. Backend mesaji eklendi mi? → messages.ts + 5 dil JSON
4. tsc --noEmit her iki tarafta gecti mi?
5. Hardcoded Turkce kalmadi mi?

Frontend: react-i18next, `apps/web/src/core/i18n/locales/<dil>/<ns>.json`
Backend: nestjs-i18n, `apps/api/src/i18n/<dil>/<ns>.json`
Kod dili Ingilizce, yorumlar Turkce, kullaniciya gorunen metinler i18n uzerinden.

**Why:** Kullanici her seferinde ceviri eksik kalmamasi icin bunu zorunlu kural olarak belirtti.
**How to apply:** Her commit/PR oncesi bu kontrol listesini uygula. CLAUDE.md'deki i18n bolumune bak.
