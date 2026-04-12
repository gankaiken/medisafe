# SilverGuard Demo Script

## Demo objective

Show the end-to-end MVP story:

1. device reading enters through MQTT
2. backend stores and evaluates it in the local SQLite demo database
3. clinic dashboard shows the alert and patient context
4. family app shows the same patient state in a family-friendly flow
5. clinician resolves the alert

## Before the demo

1. Follow [setup-guide.md](/c:/Users/ganka/Downloads/App/docs/setup-guide.md).
2. Confirm these are ready:
   - Mosquitto broker reachable at `localhost:1883`
   - backend reachable at `http://localhost:4000`
   - clinic dashboard reachable at `http://localhost:5173`
   - Flutter family app running in emulator/device if available
3. Keep these credentials ready:
   - Admin: `admin@silverguard.local` / `SilverGuard123`
   - Family: `family@silverguard.local` / `SilverGuard123`

## Seed entities used in the demo

- Patient: `PT-00456` / `Puan Rahimah Salleh`
- Device: `SG-00123`

## Step-by-step script

### Part 1. Start with the clinic dashboard

1. Open the clinic dashboard in the browser.
2. Sign in as the admin user.
3. Show the patient list page.
4. Point out:
   - patient name
   - device status
   - latest reading time
   - alert status

### Part 2. Trigger a new device reading

From a terminal, run:

```bash
npm run seed:mqtt
```

Narration:

- This publishes a vitals payload to `silverguard/readings/SG-00123`.
- The backend validates it, stores the reading in SQLite, updates the latest snapshot, and evaluates alert rules.

### Part 3. Show clinic-side alert visibility

1. Refresh the patient list if needed.
2. Open patient `PT-00456`.
3. Show:
   - latest reading snapshot
   - device status
   - alert list
   - threshold values
4. Explain that the alert was created from the incoming device reading and is now part of patient history.

### Part 4. Show family-side visibility

1. Open the Family App.
2. Sign in as `family@silverguard.local`.
3. If the account is not yet linked, go through patient linking with `PT-00456`.
4. Show the home dashboard:
   - latest reading snapshot
   - device status
   - active alert banner
5. Open the alerts inbox.
6. Open an alert detail view.

### Part 5. Show alert resolution

1. Return to the clinic dashboard patient detail page.
2. Resolve one open alert.
3. Refresh the family app alerts inbox.
4. Explain:
   - the alert remains visible in history
   - status changes to resolved
   - audit logs capture the resolution action

### Part 6. Optional admin workflow

1. Open the Community Fund page in the clinic dashboard.
2. Show:
   - balance
   - applications
   - ledger
3. Approve a pending application if one exists.
4. Refresh and show the new ledger state.

## What the audience should take away

- The backend is the source of truth.
- Device readings flow from MQTT into local backend storage and alert evaluation.
- Clinic users get operational patient views and resolution actions.
- Family users get a simpler care-view into the same underlying patient state.
- The MVP is local-demo ready on Windows with SQLite plus Mosquitto.
