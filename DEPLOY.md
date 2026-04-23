# Firebase Deployment Guide

This project deploys to Firebase Hosting (frontend) + Firebase Cloud Functions (API).

## Prerequisites

1. Install the Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Log in to Firebase:
   ```bash
   firebase login
   ```

3. **Set your Firebase project ID** in `.firebaserc`:
   Replace `YOUR_FIREBASE_PROJECT_ID` with your real Firebase project ID.
   You can find it in the [Firebase Console](https://console.firebase.google.com/) under Project Settings.

4. Install all workspace dependencies (including the Functions package):
   ```bash
   pnpm install
   ```

## Deploy

Once prerequisites are met, a single command builds and deploys everything:

```bash
firebase deploy
```

Firebase automatically runs the `predeploy` hooks configured in `firebase.json`:
- **Hosting predeploy**: Builds the React frontend (`pnpm run build:frontend`) → `artifacts/esport-platform/dist/public/`
- **Functions predeploy**: Bundles the Express API server (`pnpm run build:functions`) → `functions/lib/index.js`

Then it deploys both Hosting and the Cloud Function in one shot.

### Deploy only the frontend

```bash
firebase deploy --only hosting
```

### Deploy only the API function

```bash
firebase deploy --only functions
```

## Architecture

```
Firebase Hosting
  ├─ /api/**  →  Cloud Function "api"  (Express app from artifacts/api-server)
  └─ **       →  index.html            (React SPA from artifacts/esport-platform)
```

## Environment Variables

Firebase Functions does **not** automatically pick up your `.env` file.
Set production environment variables manually using the Firebase CLI:

```bash
firebase functions:config:set somekey.value="VALUE"
```

Or use the [Secret Manager integration](https://firebase.google.com/docs/functions/config-env#secret-manager)
for sensitive values (recommended for database credentials, API keys, etc.).

## Troubleshooting

- **"Project not found"** — Check that `.firebaserc` has the correct project ID and you are logged into the right Google account (`firebase login`).
- **Function cold starts** — The first request after a period of inactivity may be slow. Consider enabling [minimum instances](https://firebase.google.com/docs/functions/manage-functions#min-max-instances).
- **CORS errors** — The Express app already has CORS enabled globally. If you restrict origins in production, update `artifacts/api-server/src/app.ts`.
