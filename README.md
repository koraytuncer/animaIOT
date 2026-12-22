# AnimaIOT

**English** · [Türkçe](README.tr.md)

[![CI](https://github.com/koraytuncer/animaIOT/actions/workflows/ci.yml/badge.svg)](https://github.com/koraytuncer/animaIOT/actions/workflows/ci.yml)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)](LICENSE)

An open-source IoT monitoring platform for cattle, sheep and goat farming. Collar devices report body temperature,
heart rate, activity, rumination and battery; AnimaIOT ingests that data, raises alarms, streams it live to the
farmer / partner / admin panels and forwards events to partner systems via webhooks.

NestJS REST API · two React web panels · Expo mobile app · MongoDB · MQTT · device simulator.

**Docs** ([English](https://koraytuncer.github.io/animaIOT/?lang=en) · [Türkçe](https://koraytuncer.github.io/animaIOT/?lang=tr)): [Product overview](https://koraytuncer.github.io/animaIOT/overview.html) ·
[User guide](https://koraytuncer.github.io/animaIOT/user-guide.html) ·
[Technical documentation](https://koraytuncer.github.io/animaIOT/technical-docs.html)

## Screenshots

| Farmer panel — dashboard | Animal detail — live readings and health chart |
|---|---|
| ![Farmer dashboard](docs/images/screens/web-dashboard.jpg) | ![Animal detail](docs/images/screens/web-animal-detail.jpg) |
| **Admin panel — device fleet** | **Admin panel — OTA rollout** |
| ![Admin device list](docs/images/screens/admin-devices.jpg) | ![OTA rollout detail](docs/images/screens/admin-ota-detail.jpg) |

Every screen, menu by menu, is in the [user guide](https://koraytuncer.github.io/animaIOT/user-guide.html). The UI ships in 6 languages; screenshots show the Turkish locale.

## Features

- **Telemetry ingestion** — HTTP and MQTT; per-device secret authentication, idempotent writes against redelivery
- **Alarm engine** — system and partner-level threshold rules; high/low body temperature and heart rate, low battery, cover open
- **Live panels** — real-time readings over SSE; farmer, partner and admin interfaces
- **OTA** — staged rollouts with automatic halt and rollback on a failure threshold
- **Device configuration** — profiles, reporting interval and protocol managed remotely
- **Partner integration** — HMAC-signed webhooks with durable retries, API-key access
- **Multilingual** — web and mobile in 6 languages (tr, en, az, es, ru, de)
- **Hardware-free development** — a simulated fleet that speaks the real device contract

## Quick start

Prerequisites: **Node.js 20+** and **Docker** (for MongoDB and the MQTT broker).

```bash
# 1. Infrastructure: MongoDB (replica set) + Mosquitto
docker compose up -d

# 2. Dependencies (from the repo root — all workspaces)
npm install

# 3. Environment files (development defaults work as-is)
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
cp apps/admin/.env.example apps/admin/.env
cp apps/simulator/.env.example apps/simulator/.env

# 4. Schema + demo data (animal types, cities, demo admin/partner accounts)
npm run migrate

# 5. Run — each in its own terminal
npm run api      # http://localhost:3000/api
npm run web      # http://localhost:5173  (farmer / partner)
npm run admin    # http://localhost:5174  (admin)
```

**Demo accounts** (development only; never created in production):

| Panel | URL | Email | Password |
|-------|-----|-------|----------|
| Admin | http://localhost:5174 | `admin@animaiot.com` | `admin123` |
| Partner | http://localhost:5173/partner/login | `partner@demo.com` | `partner123` |
| Individual farmer | http://localhost:5173/register | sign up yourself | — |

### No hardware? Stream data with the simulator

[`apps/simulator`](apps/simulator/README.md) is a virtual device fleet that speaks the same contract (HTTP + MQTT) as a real collar:

```bash
npm run sim -- provision --count 5     # creates 5 virtual devices using the admin account
npm run sim -- run --scenario normal   # starts sending telemetry
```

The devices show up in the admin panel; assign them to a farm/animal and watch live telemetry in the web panel. Scenarios (`fever`, `low-battery`, `ota-fail`…) trigger the alarm and OTA flows. For the **Device Simulator** page in the admin panel, also run `npm run sim:serve`.

#### Your first reading: how to tell the setup worked

The quickest place to see a reading is the partner panel, because devices assigned to a partner appear there directly:

1. Create the devices for the demo partner. Either run `npm run sim:serve`, open **Cihaz Simülatörü** (Device Simulator) in the admin panel (Turkish-only), create a few devices with **Demo Hayvancılık A.Ş.** as the partner and start them; or use the CLI with the partner ID from the admin panel's partner detail URL (`/partners/<id>`):
   ```bash
   npm run sim -- provision --count 3 --partner <partnerId>
   npm run sim -- run --scenario normal
   ```
2. In the simulator terminal you should see `Bootstrap başarılı` (bootstrap succeeded), then `Telemetri yayını başarılı` (telemetry published) for each device. The first packet is sent right after bootstrap, so you don't have to wait for the reporting interval.
3. Sign in at http://localhost:5173/partner/login as `partner@demo.com` and open a device from **Devices** (its code starts with `HYO-`). The telemetry cards fill with values, and new readings arrive live over SSE.

A reading looks like this. Over MQTT it goes to the `telemetry/{deviceCode}` topic; over HTTP to `POST /api/device-gateway/telemetry`:

```json
{
  "deviceCode": "HYO-A26-0001",
  "deviceSecret": "<secret from apps/simulator/devices.json>",
  "timestamp": "2026-12-22T09:30:00.000Z",
  "batteryLevel": 99.9,
  "bodyTemperature": 38.5,
  "heartRate": 71,
  "bloodOxygenLevel": 97,
  "animalActivity": 46,
  "ruminationActivity": 55,
  "coverOpen": false,
  "signalStrength": -72,
  "deviceIp": "192.168.1.150",
  "wifiVersion": "1.2.3",
  "ssid": "Farm_SSID_Secure"
}
```

To see an alarm, switch one device to fever: `npm run sim -- scenario <deviceCode> fever` (body temperature climbs to 40.6 °C over a few readings).

**No reading?** `Bootstrap hatası` (bootstrap error) means the simulator can't reach the API: check `API_URL` in `apps/simulator/.env`. `Telemetri gönderim hatası` (telemetry send error) means the MQTT broker isn't reachable: check that `docker compose up -d` is running. If the device doesn't appear in the partner panel at all, it was created without a partner.

### Mobile

```bash
npm run mobile   # Expo dev server — see apps/mobile/README.md for .env
```

### Troubleshooting

- **Port in use (27017 / 1883):** stop any MongoDB or Mosquitto service running on the host, or change the port mapping in `docker-compose.yml` and update `MONGO_URI` / `MQTT_URL` accordingly.
- **Transaction errors:** MongoDB is not running as a replica set. Without Docker, see [apps/api/README.md](apps/api/README.md#replica-set-transaction-desteği-için-zorunlu).
- **Start from scratch:** `docker compose down -v` deletes the database; then run `npm run migrate` again.

## Documentation

| Document | Contents |
|----------|----------|
| [Product overview](https://koraytuncer.github.io/animaIOT/overview.html) | What it does, who it is for, how it works, roadmap |
| [User guide](https://koraytuncer.github.io/animaIOT/user-guide.html) | Farmer, partner and admin panels — with screenshots |
| [Technical documentation](https://koraytuncer.github.io/animaIOT/technical-docs.html) | Architecture, data model, IoT flow, setup, deployment, known gaps |
| [docs/](docs/README.md) | Architecture, database schema, per-module API reference, panel docs |
| [CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md) | Contribution guide · vulnerability reporting |

The HTML docs (overview, user guide, technical documentation) are available in English and Turkish and are published from `docs/` with GitHub Pages. The Markdown reference under `docs/`, code comments and commit messages are in Turkish; code identifiers are in English. Issues and pull requests are welcome in English or Turkish.

## Architecture

```
apps/
  api/       → NestJS backend (REST API, SSE, MQTT consumer)
  web/       → Individual farmer + partner UI (Vite + React + shadcn/ui)
  admin/     → Admin panel (device inventory, OTA, partners, support)
  mobile/    → Farmer mobile app (Expo / React Native, SDK 58 — PanelUI + Uniwind)
  simulator/ → Virtual device fleet (CLI + local control server)
packages/
  types/     → API contract: enums, constants, request/response types (@repo/types)
  http/      → HTTP client + session + auth API — shared by web, admin and mobile (@repo/http)
  ui/        → Shared shadcn components + app shell (@repo/ui)
  config/    → Shared tsconfig + ESLint (@repo/config)
```

### 📱 Mobile app

`apps/mobile` is the Expo (React Native) app for individual and corporate farmers: Expo SDK 58,
`expo-router`, its own design system (`src/ui/`) + PanelUI controls, Uniwind (Tailwind v4).
It is an npm workspace of the monorepo — dependencies install with the root `npm install`; it uses the same
REST API as the web panel, and its session core comes from `@repo/http` (body mode, tokens in SecureStore).
Details: [apps/mobile/README.md](apps/mobile/README.md), [docs/panels/mobile.md](docs/panels/mobile.md)

### User types

| Type | Interface | Login |
|------|-----------|-------|
| Individual farmer | `apps/web` (`/login`) | `POST /api/auth/login` |
| Partner (corporate) | `apps/web` (`/partner/login`) | `POST /api/partners/login` |
| Admin | `apps/admin` (`/login`) | `POST /api/auth/login` (`accountType: admin`) |

### Backend modules (summary)

- **auth** — individual/admin registration, login, JWT + refresh token
- **partners** — partner registration/login, device views
- **farms / animals / devices / assignments** — farm operations
- **telemetry** — MQTT consumer
- **firmware / ota / config-profiles** — OTA and device configuration
- **cities** — multi-country city/district reference data
- **tickets, audit-logs, webhooks, system-settings, …** — admin domains

Details: [apps/api/README.md](apps/api/README.md)

## Authentication (JWT + refresh token)

Login/register responses return a **token pair**:

```json
{
  "access_token": "<JWT, 15 min by default>",
  "refresh_token": "<opaque, 30 days by default>",
  "user": { ... }
}
```

| Endpoint | Description |
|----------|-------------|
| `POST /api/auth/refresh` | Refresh token rotation (`{ refresh_token }`) |
| `POST /api/auth/logout` | Revoke the refresh token (JWT required) |

The browser panels (`web`, `admin`) carry the refresh token in an **httpOnly cookie** (`x-auth-session` header) and keep the access token in memory only; the body format above is for mobile and API clients. Every client silently refreshes on 401; if the refresh token is rejected, it clears the session and redirects to login. The shared behaviour lives in `@repo/http` — see [docs/packages.md](docs/packages.md), [docs/api/auth.md](docs/api/auth.md). Details: [apps/api/src/modules/auth/README.md](apps/api/src/modules/auth/README.md)

## API response envelope

Success: `{ success: true, message: string, data: T }`  
Language: `x-lang: tr | en | az | es | ru | de` header

## Frontend architecture (feature-based)

```
apps/web/src/   (apps/admin/src/ follows the same layout)
  routes/            → paths + AppRoutes
  core/api/          → session.ts (session setup with @repo/http), http.ts, queryClient.ts
  features/<feature>/
    containers/      → orchestration
    components/      → presentation
    hooks/           → react-query
    services/        → axios calls
    schemas/         → zod
```

### Form dialog convention

In dialog/sheet forms, `form.reset()` runs **when the dialog opens** (`useEffect` with an `open` dependency) — never on close or on mount, otherwise fields reset during the closing animation. Examples: `AnimalFormDialog`, `DeviceFormDialog`, `FarmFormDialog`.

## App READMEs

| App | README |
|-----|--------|
| API | [apps/api/README.md](apps/api/README.md) |
| Web | [apps/web/README.md](apps/web/README.md) |
| Admin | [apps/admin/README.md](apps/admin/README.md) |
| Mobile | [apps/mobile/README.md](apps/mobile/README.md) |
| Simulator | [apps/simulator/README.md](apps/simulator/README.md) |
| AI assistant rules | [CLAUDE.md](CLAUDE.md) |

## ESLint

`apps/api` has its own flat config. `apps/web`, `apps/admin`, `packages/ui` and `packages/http` share one rule set (`packages/config/eslint/react.mjs`); `apps/mobile` uses `eslint-config-expo`.

## Root commands

```bash
npm run typecheck   # type-check every workspace
npm run lint        # web, admin, mobile, @repo/ui, @repo/http
npm run test        # API jest + web/admin/@repo/http vitest
npm run test:e2e    # API e2e (in-memory MongoDB replica set)
npm run build       # types + API + web + admin
npm run migrate     # API migrations + demo data
npm run dev:types   # @repo/types watch (while changing types often)
```

`@repo/types` is built automatically after `npm install` (`postinstall`).

## License

Copyright (C) 2026 Koray Tuncer

This program is free software: you can redistribute it and/or modify it under the terms of the GNU Affero
General Public License version 3 as published by the Free Software Foundation. It is distributed in the hope
that it will be useful, but WITHOUT ANY WARRANTY. See the [LICENSE](LICENSE) file for details.

In short: you may use, modify and run the code, including commercially. If you distribute a modified version
**or offer it as a service over a network**, you must make that version's source code available to its users
under the AGPL-3.0.
