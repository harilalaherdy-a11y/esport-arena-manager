# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server (unused)
│   └── esport-platform/    # Esport Tournament Platform (React + Vite)
├── lib/                    # Shared libraries (unused)
└── pnpm-workspace.yaml
```

---

## Esport Tournament Platform (`artifacts/esport-platform`)

A full professional esports tournament platform for mobile gamers in Madagascar.
**Frontend-only** (React + Vite) backed by **Firebase Auth + Firestore**.

### Tech Stack
- React 19 + Vite 7
- Firebase 12 (Authentication + Firestore)
- Tailwind CSS
- Wouter (routing)
- Lucide React (icons)

### Features
- **Auth**: Google, Facebook, Email/Password via Firebase
- **Tournaments**: Real-time Firestore data, join with duplicate prevention, player count tracking
- **Registrations**: Firestore collection, payment screenshot URL submission
- **Admin Panel**: Create/delete tournaments, approve/reject registrations, view all users
- **Profile Page**: User stats, global leaderboard (ranked by confirmed tournaments)
- **Dashboard**: Personal tournament history with statuses (pending/confirmed/rejected)
- **Payment**: Mobile Money instructions, screenshot URL submission to Firestore
- **Footer**: Phone +261 37 49 835 22 on all pages
- **French UI**: 100% French interface
- **Ariary currency**: All prices in "50 000 Ar" format

### Design
- Dark gaming theme (black + neon green/blue)
- Orbitron + Rajdhani fonts
- Neon glow effects, scanline textures
- Fully responsive, mobile-first

### Source Structure
```
src/
  config/
    firebase.ts          # Firebase + Firestore init (reads VITE_ env vars)
    site.ts              # Site config (name, phone, domain, paymentNumber)
  lib/
    firestore.ts         # All Firestore CRUD operations + types
  context/
    AuthContext.tsx      # Firebase Auth context (Google/Facebook/Email)
  hooks/
    useTournaments.ts    # Real-time tournament data (falls back to demo data)
    useRegistrations.ts  # User/all registrations hooks
  components/
    Navbar.tsx           # Navbar with admin link, profile avatar
    Footer.tsx           # Shared footer with phone number
    SocialLogin.tsx      # Google + Facebook buttons
    TournamentCard.tsx   # Reusable tournament card with progress bar
    ProtectedRoute.tsx   # Auth + admin route guard
    FirebaseSetupBanner.tsx  # Yellow banner when Firebase not configured
  pages/
    Home.tsx             # Hero + features + live tournament preview
    Login.tsx            # Firebase login (social + email)
    Register.tsx         # Firebase register (social + email)
    Tournaments.tsx      # Firestore tournament list
    Dashboard.tsx        # User history + join links for pending payments
    Payment.tsx          # Payment instructions + screenshot URL submission
    Profile.tsx          # User profile + global leaderboard
    Admin.tsx            # Admin panel (tournaments, registrations, users)
    not-found.tsx        # 404
  App.tsx                # Routes (French + legacy English aliases)
```

### Firestore Collections
- `users/{uid}` — uid, username, email, isAdmin, joinedTournaments, createdAt
- `tournaments/{id}` — title, game, prizePool, maxPlayers, currentPlayers, status, date, description
- `registrations/{userId}_{tournamentId}` — userId, username, email, tournamentId, status, paymentScreenshotUrl

### Admin Access
- Login with email: `admin@esport.com`
- Admin panel visible in navbar, accessible at `/admin`

### Firebase Setup (Required for full functionality)
Add these environment variables (Replit Secrets):
```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```
Without these, the app runs in **Demo Mode** (read-only, no real auth).

### Site Config (`src/config/site.ts`)
```ts
siteConfig.name          = "Esport Madagascar Pro"
siteConfig.domain        = "esport-madagascar.com"
siteConfig.phone         = "+261 37 49 835 22"
siteConfig.paymentNumber = "+261 34 12 345 67"
```
