# Web (çiftçi/partner UI) — build context repo köküdür (Root Directory = /).
# Statik dist, Caddy ile servis edilir; Caddy aynı zamanda /api'yi API servisine
# proxy'ler çünkü frontend API'yi göreli /api yolundan çağırıyor
# (packages/http/src/index.ts → baseURL: '/api').
FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY apps/admin/package.json apps/admin/
COPY apps/mobile/package.json apps/mobile/
COPY apps/simulator/package.json apps/simulator/
COPY packages/types/package.json packages/types/
COPY packages/http/package.json packages/http/
COPY packages/ui/package.json packages/ui/

RUN npm ci -w apps/web -w packages/types -w packages/http -w packages/ui --include-workspace-root

COPY packages packages
COPY apps/web apps/web

# Vite, @repo/* alias'larını kaynağa çözüyor; ancak `tsc -b` @repo/types'i
# node_modules üzerinden (dist/index.d.ts) arıyor — önce derlenmeli.
RUN npm run build -w packages/types \
 && npm run build -w apps/web

FROM caddy:2-alpine
COPY --from=build /app/apps/web/dist /srv
COPY apps/web/Caddyfile /etc/caddy/Caddyfile
