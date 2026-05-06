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

The Cloud Function reads several environment variables at startup. They are split
into two categories: **secrets** (stored in Google Cloud Secret Manager) and
**non-secret config** (stored in `functions/.env`, which is deployed alongside the
function code).

### Non-secret config (`functions/.env`)

`functions/.env` is committed to the repository and deployed automatically. It
currently sets:

| Variable   | Value        | Purpose                            |
|------------|--------------|------------------------------------|
| `NODE_ENV` | `production` | Enables production logging mode    |
| `LOG_LEVEL`| `info`       | Controls minimum log severity      |

You can change these values directly in `functions/.env` without using any
external service.

### Secrets (Google Cloud Secret Manager)

`DATABASE_URL` and `CORS_ORIGIN` are declared as secrets in
`functions/src/index.ts`. Firebase pulls them from Google Cloud Secret Manager
at deploy time and injects them as environment variables into the function
runtime. **Never put these values in `.env` or commit them to the repository.**

#### 1. Enable the Secret Manager API

```bash
gcloud services enable secretmanager.googleapis.com --project YOUR_FIREBASE_PROJECT_ID
```

#### 2. Create the `DATABASE_URL` secret

This is the PostgreSQL connection string for your production database.

```bash
echo -n "postgresql://USER:PASSWORD@HOST:5432/DB_NAME" | \
  gcloud secrets create DATABASE_URL \
    --data-file=- \
    --replication-policy=automatic \
    --project YOUR_FIREBASE_PROJECT_ID
```

Replace `USER`, `PASSWORD`, `HOST`, and `DB_NAME` with your actual credentials
(e.g. from Replit's built-in database or another managed PostgreSQL provider).

#### 3. Create the `CORS_ORIGIN` secret

This is the allowed origin(s) for cross-origin requests. In production it should
be your Firebase Hosting URL. Multiple origins are comma-separated.

```bash
echo -n "https://YOUR_FIREBASE_PROJECT_ID.web.app" | \
  gcloud secrets create CORS_ORIGIN \
    --data-file=- \
    --replication-policy=automatic \
    --project YOUR_FIREBASE_PROJECT_ID
```

#### 4. Grant the function access to the secrets

Cloud Functions v2 (gen2) runs as the **Compute Engine default service account**
(`PROJECT_NUMBER-compute@developer.gserviceaccount.com`). Grant it
`Secret Manager Secret Accessor` on each secret:

```bash
PROJECT_NUMBER=$(gcloud projects describe YOUR_FIREBASE_PROJECT_ID --format='value(projectNumber)')
SERVICE_ACCOUNT="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"

gcloud secrets add-iam-policy-binding DATABASE_URL \
  --member="serviceAccount:${SERVICE_ACCOUNT}" \
  --role="roles/secretmanager.secretAccessor" \
  --project YOUR_FIREBASE_PROJECT_ID

gcloud secrets add-iam-policy-binding CORS_ORIGIN \
  --member="serviceAccount:${SERVICE_ACCOUNT}" \
  --role="roles/secretmanager.secretAccessor" \
  --project YOUR_FIREBASE_PROJECT_ID
```

#### Updating a secret value

To rotate or update a secret, add a new version:

```bash
echo -n "NEW_VALUE" | \
  gcloud secrets versions add SECRET_NAME \
    --data-file=- \
    --project YOUR_FIREBASE_PROJECT_ID
```

Then redeploy the function so it picks up the latest version:

```bash
firebase deploy --only functions
```

### Local development

The Firebase emulator handles secrets and regular env vars via two separate files,
both in the `functions/` directory and both git-ignored:

| File | Purpose |
|------|---------|
| `functions/.env.local` | Non-secret overrides (`NODE_ENV`, `LOG_LEVEL`, etc.) |
| `functions/.secret.local` | Secret values (`DATABASE_URL`, `CORS_ORIGIN`) for the emulator |

**Set up both files before starting the emulator:**

```bash
# 1. Non-secret env vars
cp functions/.env.local.example functions/.env.local
# edit NODE_ENV, LOG_LEVEL, etc. as needed

# 2. Secrets for the emulator (key=value, one per line, no quotes)
cat > functions/.secret.local <<'EOF'
DATABASE_URL=postgresql://user:password@localhost:5432/esport_dev
CORS_ORIGIN=http://localhost:5173
EOF

# 3. Start the emulator
firebase emulators:start
```

> **Note:** `functions/.secret.local` is automatically added to `.gitignore` by
> the Firebase CLI when you first run `firebase init functions`. If you do not
> see it ignored, add `functions/.secret.local` to `.gitignore` manually.

## Troubleshooting

- **"Project not found"** — Check that `.firebaserc` has the correct project ID and you are logged into the right Google account (`firebase login`).
- **Function cold starts** — The first request after a period of inactivity may be slow. Consider enabling [minimum instances](https://firebase.google.com/docs/functions/manage-functions#min-max-instances).
- **CORS errors** — The Express app already has CORS enabled globally. If you restrict origins in production, update `artifacts/api-server/src/app.ts`.
