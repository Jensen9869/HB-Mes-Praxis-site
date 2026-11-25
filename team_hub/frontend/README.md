# BM TeamHub — Frontend

The **BM TeamHub** single-page application: the public website (home, team hub, teams, groups, people, categories, search) plus a full **admin console** (dashboard, people/teams/groups management, administrator accounts, and account security). It consumes the [backend API](../backend/README.md) and can run against a live backend or an in-memory mock adapter.

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + React Router 7 |
| Build tool | Vite |
| Styling | Tailwind CSS v4 + lucide-react icons |
| Motion | `motion` (Framer Motion) |
| Dev / prod server | Custom Express server (`server.ts`) that serves Vite in dev and the static build in prod |
| API layer | Typed service clients + `apiClient` (bearer-token aware); swappable mock adapter |
| State | React Context (`AppProvider`, `AuthProvider`) |
| Testing | `tsx src/tests/runTests.ts` (contract tests against the mock adapter) |

## Environment variables

All frontend env vars are prefixed with `VITE_` so Vite exposes them to the browser bundle. The single non-prefixed var is `PORT`, used by the Express dev server. Copy `.env.example` to `.env` and adjust.

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_USE_MOCK_API` | `true` | `"true"` uses the in-memory mock adapter (no backend needed); `"false"` calls the real backend |
| `VITE_API_BASE_URL` | `/api/v1` | Backend base URL. Same-origin in production; for local dev point at the backend origin, e.g. `http://localhost:3000/api/v1` |
| `VITE_ENABLE_LATENCY_SIMULATION` | `false` | Adds simulated network latency in dev so async UI states are visible |
| `PORT` | `3000` | Port for the Express + Vite dev server (`npm run dev`). Use e.g. `5173` when the backend listens on `3000` |

> `NODE_ENV`, `DEV` and `PROD` are injected by Vite at build time — do not set them manually. `APP_NAME` is fixed to `BM TeamHub` in code.

## Running locally

**Prerequisites:** Node.js 20+.

```bash
npm install
cp .env.example .env   # then edit values
npm run dev            # Express + Vite dev server, prints local + network URLs
```

Two ways to develop:

- **Mock mode** (`VITE_USE_MOCK_API=true`, the default when unset): no backend required; all API calls are served by the in-memory adapter in `src/api/mock/`.
- **Live mode** (`VITE_USE_MOCK_API=false`): point `VITE_API_BASE_URL` at a running backend (see `backend/README.md`), e.g. `http://localhost:3000/api/v1`. The dev session auto-restores from `sessionStorage`.

## Admin console

Admin routes live under `/admin` and are guarded by `AdminLayout`, which requires a valid session and redirects to `/admin/login` otherwise.

- **Login** (`/admin/login`) — email + password, with a second step for TOTP 2FA when enabled. Accounts flagged `mustChangePassword` are redirected to the password-change page.
- **Dashboard** — stats overview.
- **People / Teams / Groups** — CRUD management with image upload.
- **University Regions** (`/admin/university-regions`) — manage geographic regions (create, edit, activate/deactivate).
- **University Countries** (`/admin/university-countries`) — manage countries within regions (create, edit, activate/deactivate, filter by region).
- **University Partners** (`/admin/university-partners`) — manage university partnerships (create, edit, publish/unpublish, activate/deactivate, filter by region/country/status).
- **Administrators** (`/admin/admins`, admin role only) — create/edit/deactivate admins, roles, one-time initial-password notices, pending email-change badges, and password resets.

### Public University Partner pages

| Route | Page | Description |
|-------|------|-------------|
| `/teamhub/partners/university` | `UniversityPartnersPublicPage` | Landing page with hero, global stats, search, region cards |
| `/teamhub/partners/university/:regionSlug` | `UniversityPartnerRegionPage` | Region detail with stats, country cards, expanded university view, detail modal |
| `/teamhub/partners/university/:regionSlug/:countrySlug` | `UniversityPartnerCountryPage` | Country detail with university cards, status filter, detail modal |

All public pages use debounced search (350ms) matching the admin pattern. Components live in `src/components/university-partners/` (Hero, Stats, Grid, RegionCard, CountryCard, UniversityCard, UniversityLogo, UniversityDetailModal, CountrySection, Breadcrumbs, Loading, ErrorState, EmptyState).
- **Account Security** (`/admin/change-password`) — change your password and manage TOTP two-factor authentication (setup shows the secret + otpauth URL, then verifies a code to enable).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Express + Vite dev server |
| `npm run build` | Build the SPA to `dist/` and bundle the Express server to `dist/server.cjs` |
| `npm start` | Run the compiled server (serves the static build + SPA fallback) |
| `npm run lint` | TypeScript type checking (`tsc --noEmit`) |
| `npm test` | Contract tests against the mock adapter |

## Project layout

```text
frontend/
├── server.ts                  # Express server: Vite dev middleware or static build + security headers
├── vite.config.ts
├── src/
│   ├── App.tsx                # routes (public + admin)
│   ├── pages/                 # public pages (home, teamhub, teams, groups, people, search, legal, university partners)
│   ├── admin/pages/           # admin console pages (including university regions, countries, partners)
│   ├── admin/components/      # admin forms (UniversityRegionForm, UniversityCountryForm, UniversityPartnerForm)
│   ├── components/
│   │   ├── university-partners/  # public university partner UI (Hero, Stats, Grid, RegionCard, CountryCard, UniversityCard, UniversityLogo, UniversityDetailModal, CountrySection, Breadcrumbs, Loading, ErrorState, EmptyState)
│   │   └── ui/                # shared UI components (Button, Modal, etc.)
│   ├── hooks/                 # useUniversityRegions, useUniversityRegion, useUniversityCountry, useDebouncedValue, etc.
│   ├── layouts/               # PublicLayout, TeamHubLayout, AdminLayout
│   ├── components/            # shared + UI components
│   ├── api/                   # typed API clients + apiClient (token-aware fetch)
│   │   └── mock/              # in-memory mock adapter + seed data
│   ├── context/               # AppProvider, AuthProvider (session + MFA state)
│   ├── types/                 # shared contracts (auth, admin, teams, people, ...)
│   ├── config/env.ts          # typed env access (mock switch, base URL)
│   └── tests/runTests.ts      # contract tests
```

## Production

Build and serve on a server (or behind a reverse proxy):

```bash
npm run build
npm start          # serves dist/ with SPA fallback on $PORT (default 3000)
```

- In production `VITE_USE_MOCK_API` must be `"false"` and `VITE_API_BASE_URL` must point at the backend (either the same origin behind a proxy or the backend URL directly, e.g. `https://api.example.com/api/v1`).
- The Express server emits hardened security headers on every response (nosniff, frame-ancestors, referrer policy, permissions policy, COOP) and disables the `x-powered-by` header.
- CORS is controlled by the backend's `CORS_ORIGIN` — allow the frontend origin there.
- The production app can be deployed as a container or static bundle; the backend deployment (Docker Compose + nginx) is documented in [`backend/README.md`](../backend/README.md).