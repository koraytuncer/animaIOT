#!/bin/sh
# Konteyner acilis sirasi: replica set -> migration -> API.
#
# Bu adimlar neden start command'e "&&" ile yazilmiyor: bazi platformlar start
# command'i her zaman shell'e vermiyor; "&&" argüman olarak parcalaninca
# yalnizca ilk komut calisiyor ve konteyner sessizce kapaniyor.
set -e

cd /app

# Idempotent — replica set zaten aktifse sadece log basar.
npm run setup:replica-set -w apps/api

# Idempotent — uygulanmis migration'lar [skip] ile gecilir.
npm run migrate -w apps/api

# exec: sinyaller (SIGTERM) dogrudan node surecine gitsin, graceful shutdown calissin.
exec node apps/api/dist/src/main.js
