# SilverGuard Setup Guide

## Prerequisites

- Node.js 20+
- npm
- Mosquitto installed locally, or Docker only for the Mosquitto broker
- Flutter SDK only if you want to run the family app locally

## Environment

1. Copy `.env.example` to `.env`.
2. Review these important values:
   - `SQLITE_PATH`
   - `MQTT_URL`
   - `MQTT_TOPIC_PREFIX`
   - `JWT_ACCESS_SECRET`
   - `JWT_REFRESH_SECRET`

Default local values:

- SQLite DB file: `./data/silverguard.sqlite`
- MQTT broker: `mqtt://localhost:1883`

## Install dependencies

```bash
npm install
```

## Start Mosquitto

If Mosquitto is installed directly on Windows, start that service first.

If you prefer Docker only for the broker:

```bash
docker compose up mosquitto
```

## Start the backend

```bash
npm run dev:backend
```

Backend URL:

- `http://localhost:4000`

On first run, the backend will create and seed the SQLite database automatically.

## Start the clinic dashboard

```bash
npm run dev:web
```

Dashboard URL:

- `http://localhost:5173`

## Verify backend and web builds

```bash
npm test -w apps/backend
npm run build -w apps/backend
npm run build -w apps/web
```

## Demo credentials

- Admin / Clinician
  - email: `admin@silverguard.local`
  - password: `SilverGuard123`
- Family
  - email: `family@silverguard.local`
  - password: `SilverGuard123`

## Demo seed data

- Patient ID: `PT-00456`
- Device ID: `SG-00123`
- SQLite file: `data/silverguard.sqlite`

Seed MQTT reading:

```bash
npm run seed:mqtt
```

## Recommended startup order for demo day

1. Start Mosquitto
2. Run `npm run dev:backend`
3. Run `npm run dev:web`
4. Log in through the clinic dashboard
5. Run `npm run seed:mqtt`
6. Show alert visibility in the clinic dashboard
7. Show the same patient state in the family app if Flutter is available
