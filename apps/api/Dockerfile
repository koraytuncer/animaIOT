# NestJS API — build context repo köküdür (docker build -f apps/api/Dockerfile .).
# npm workspaces nedeniyle apps/api tek başına build edilemez: package-lock.json
# ve packages/types kökte durur.
FROM node:22-alpine

WORKDIR /app

# Önce yalnızca manifest'ler kopyalanır; kaynak değiştiğinde bağımlılık
# katmanı cache'ten gelir.
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY apps/admin/package.json apps/admin/
COPY apps/mobile/package.json apps/mobile/
COPY apps/simulator/package.json apps/simulator/
COPY packages/types/package.json packages/types/
COPY packages/http/package.json packages/http/
COPY packages/ui/package.json packages/ui/

# Sadece api + types workspace'i kurulur — web/mobile bağımlılıkları image'a girmez.
RUN npm ci -w apps/api -w packages/types --include-workspace-root

COPY packages/types packages/types
COPY apps/api apps/api

# api, @repo/types'i dist üzerinden import ediyor (packages/types/package.json → main),
# bu yüzden types önce derlenir. nest build, i18n JSON'larını dist/i18n'e kopyalar.
RUN npm run build -w packages/types \
 && npm run build -w apps/api

# NODE_ENV build'den SONRA set edilir; önce set edilseydi npm ci devDependencies'i
# atlar ve nest build çalışmazdı. devDependencies image'da kalır: pre-deploy
# migration komutu ts-node'a ihtiyaç duyuyor.
ENV NODE_ENV=production

EXPOSE 3000
# nest build çıktısı dist/src/main.js — tsconfig src dışındaki scripts/'i de
# kapsadığı için rootDir apps/api'ye kayıyor. i18n JSON'ları dist/i18n'de kalıyor
# ve app.module.ts cwd=/app iken oraya çözüyor.
CMD ["sh", "/app/apps/api/start.sh"]
