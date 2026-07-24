# Admin paneli — build context repo köküdür (Root Directory = /).
# Yapı apps/web ile aynı: statik dist + Caddy, /api aynı origin üzerinden proxy'lenir.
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

RUN npm ci -w apps/admin -w packages/types -w packages/http -w packages/ui --include-workspace-root

COPY packages packages
COPY apps/admin apps/admin

# `tsc -b` @repo/types'i dist üzerinden çözüyor — önce derlenmeli.
RUN npm run build -w packages/types \
 && npm run build -w apps/admin

FROM caddy:2-alpine
COPY --from=build /app/apps/admin/dist /srv
COPY apps/admin/Caddyfile /etc/caddy/Caddyfile
