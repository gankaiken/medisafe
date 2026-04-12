# Flutter Verification Checklist

Use this checklist in the next environment where Flutter is installed.

## Commands

```bash
cd apps/family_app
flutter pub get
flutter analyze
flutter run
```

If using Android emulator and backend is local:

- default API base already points to `http://10.0.2.2:4000`

## Screens to verify first

1. Login page
2. Registration page
3. Patient linking page
4. Home dashboard page
5. Alerts inbox page
6. Alert detail page
7. Vitals history page
8. Settings page

## Suggested smoke test

1. Launch the app.
2. Sign in as `family@silverguard.local` / `SilverGuard123`.
3. Link patient `PT-00456` if needed.
4. Verify the home dashboard shows latest reading snapshot and device status.
5. Open Alerts inbox and confirm alert list appears.
6. Open one alert detail.
7. Open Vitals history and confirm reading list loads.
8. Open Settings and save notification preferences.

## If you want to test registration

1. Open registration page.
2. Create a new family account.
3. Link patient `PT-00456`.
4. Verify dashboard and alerts still load afterward.

## Expected blockers to watch

- Flutter SDK not installed
- emulator/device cannot reach local backend
- backend not running on `localhost:4000`
- no seeded or recent device reading available, which makes dashboard look empty
