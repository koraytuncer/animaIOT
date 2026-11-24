# Simulator kontrol sunucusu (`serve` modu) — build context repo köküdür.
# Admin panelindeki simulator ekrani bu servise istek atarak sanal cihaz üretir,
# filoyu baslatir/durdurur ve senaryo degistirir.
FROM node:22-alpine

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

RUN npm ci -w apps/simulator --include-workspace-root

COPY apps/simulator apps/simulator

# tsconfig NodeNext + package.json'da "type" yok → tsc CJS üretir, düz node ile
# çalisir (tsx image'a girmez).
RUN npm run build -w apps/simulator

ENV NODE_ENV=production

# devices.json ve simulator.config.json process.cwd()'ye yazilir — cwd volume
# olmali, aksi halde provision edilen cihazlar her deploy'da kaybolur.
WORKDIR /data

EXPOSE 3005
CMD ["node", "/app/apps/simulator/dist/main.js", "serve"]
