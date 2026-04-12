# SilverGuard MVP

SilverGuard is a monorepo MVP for remote vital signs monitoring for elderly Malaysians.

## Included

- NestJS backend
- SQLite local demo storage
- Mosquitto MQTT ingestion using `silverguard/readings/{device_id}`
- React + TypeScript clinic dashboard
- Flutter family app source
- Seeded demo data and credentials

## Core flow

1. A bedside device publishes a reading to `silverguard/readings/{device_id}`.
2. The backend validates the payload and device-patient linkage.
3. The reading is written into the local SQLite demo database.
4. A latest-reading snapshot is updated per patient.
5. The alert engine evaluates rules synchronously.
6. Alerts are stored in SQLite and exposed to the clinic dashboard and family app.

## Start Here

- Setup guide: [docs/setup-guide.md](/c:/Users/ganka/Downloads/App/docs/setup-guide.md)
- Demo script: [docs/full-demo-walkthrough.md](/c:/Users/ganka/Downloads/App/docs/full-demo-walkthrough.md)
- MVP limitations: [docs/mvp-limitations.md](/c:/Users/ganka/Downloads/App/docs/mvp-limitations.md)
- Flutter handoff checklist: [docs/flutter-verification-checklist.md](/c:/Users/ganka/Downloads/App/docs/flutter-verification-checklist.md)

## Demo credentials

- Admin / Clinician: `admin@silverguard.local` / `SilverGuard123`
- Family: `family@silverguard.local` / `SilverGuard123`

## Seed data

- Seed patient: `PT-00456`
- Seed device: `SG-00123`
- Local SQLite file: `data/silverguard.sqlite`
- Seed reading publisher: `npm run seed:mqtt`
