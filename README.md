# LIKYA: Reality Engine | Antalya Edition

Antalya'nın gerçek mekânlarında geçen, yapay zekâ destekli bir keşif ve interaktif gizem platformu.
An AI-assisted real-world exploration and interactive mystery platform set in the real places of Antalya, Türkiye.

Turkish is the primary language, English the secondary. The interface is mobile-first and installable as a PWA.

> **Fiction and history are kept apart.** Every mission is original fiction and is labelled as such. Every historical
> statement shown in the app is stored with a recorded source and a verification level (`direct` or `indirect`).
> The game never asks anyone to enter restricted areas, visit ruins at night, or disturb cultural heritage, and
> every on-site step has a "play from anywhere" alternative.

## What is in the box

- **Interactive map** of 12 real, publicly accessible places (Kaleiçi, Hadrian's Gate, the Old Harbour, Aspendos,
  Perge, Termessos, Side, Olympos, Phaselis, Antalya Museum, Düden, Yivli Minare) with three route guides.
  The map provider is an adapter (`osm`, `maptiler`, `custom`, `none`); a schematic SVG map takes over whenever
  the live map cannot load.
- **Ten complete original missions** (100 scenes, 123 branches, 70 clues), each with at least five clues,
  three decision points and several endings. The last mission unlocks after three others are finished.
- **Deterministic story engine** with server-side validation: conditions, effects, locked choices, scene variants
  and ending calculation, plus a validator that explores every reachable state of a story graph.
- **Eight AI characters** with knowledge boundaries. Replies come from Claude when a key is configured and from
  authored scripted replies otherwise; a guard stops characters revealing solutions the player has not earned.
- **Evidence journal**, clue relationships, progress, 11 achievements, profile, saved places.
- **Optional check-in** by geolocation (permission-based, coordinates never stored), by hand, or by QR code.
- **Content studio** (`/admin`) for locations, missions, scenes, branches, clues, characters, sources, facts,
  translations, users and publication, with revision history and restore.
- **Privacy-conscious analytics**: no user id on events, small groups withheld, opt-out deletes activity rows.
- **Accounts**: guest play with no personal data, upgrade to a full account without losing progress,
  data export and account deletion.

## Requirements

- Node.js 22 or newer (developed on 24)
- npm

No external service is required. Without any configuration the app runs on a local SQLite file,
OpenStreetMap tiles and scripted character replies.

## Local setup

```bash
npm install
cp .env.example .env        # then edit .env; see the table below
npm run db:seed             # creates the database, applies migrations, loads content
npm run dev                 # http://localhost:3000
```

To create the first admin account, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10+ characters) in `.env`
before running `npm run db:seed`. Nothing is created when they are empty.

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `APP_URL` | yes in production | Public base URL. Used for the same-origin check, sitemap, metadata and QR codes. |
| `DATABASE_URL` | yes | `file:./data/likya.db` locally, or a `libsql://…` Turso URL. |
| `DATABASE_AUTH_TOKEN` | Turso only | Auth token for a remote libSQL database. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | optional | First admin, read once by `npm run db:seed`. |
| `AI_PROVIDER` | optional | `scripted`, `anthropic`, or empty (Claude when a key is set, otherwise scripted). |
| `ANTHROPIC_API_KEY` | optional | Enables Claude for character dialogue. |
| `AI_MODEL` | optional | Defaults to `claude-haiku-5-5`. |
| `NEXT_PUBLIC_MAP_PROVIDER` | optional | `osm` (default), `maptiler`, `custom`, `none`. Read at build time. |
| `NEXT_PUBLIC_MAPTILER_KEY` | MapTiler only | MapTiler API key. |
| `NEXT_PUBLIC_MAP_STYLE_URL` | custom only | A MapLibre style URL. |
| `ANALYTICS_MIN_COHORT` | optional | Groups smaller than this are withheld in admin reports (default 3). |

`RATE_LIMIT_DISABLED` and `INSECURE_COOKIES` exist only for the automated tests. **Never set them in production.**

`.env.test` is committed on purpose: it holds fixture values for a throwaway test database and nothing else.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Unit and integration tests (Vitest, 142 tests) |
| `npm run test:e2e` | End-to-end tests (Playwright, 20 tests); builds and starts the app itself |
| `npm run verify` | lint + typecheck + unit/integration tests + build |
| `npm run db:generate` | Generate a migration after changing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Apply migrations and load content (`-- --force` overwrites built-in content) |

The end-to-end tests drive Microsoft Edge, which is already present on Windows. On other systems run
`npx playwright install chromium` and start the tests with `E2E_BROWSER_CHANNEL=` (empty).

## Verification status

Last full run, 12 November 2026, Windows 11, Node 24:

| Check | Result |
| --- | --- |
| `npm run lint` | passed, 0 errors, 0 warnings |
| `npm run typecheck` | passed |
| `npm test` | 4 files, 142 tests passed |
| `npm run test:e2e` | 20 tests passed (17 desktop, 3 phone viewport) |
| `npm run build` | passed |

The tests cover authentication, map data, mission loading, clue collection, branching, ending calculation,
progress saving, permissions, admin authorization, API validation and error states, and they confirm the app
stays usable with no AI key, no map provider and location access refused.

## Deployment

The app is a standard Next.js server. It has **not** been deployed by the author.

### Single server with a disk (Railway, Fly.io, any VPS)

SQLite needs a persistent disk, and the in-memory rate limiter needs exactly one running instance.

1. Create a service from this repository. Build command: `npm run build`. Start command: `npm run start:prod`
   (applies migrations, loads content once, then starts the server; safe to run on every boot).
2. Attach a volume at `/data` and set `DATABASE_URL=file:/data/likya.db`.
3. Set `APP_URL=https://<your domain>`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `NEXT_PUBLIC_MAP_PROVIDER` / its key.
   `NEXT_PUBLIC_*` values are baked in at build time, so set them before the build.
4. Add the custom domain in the host's dashboard. It shows the DNS records to create.
5. Open `https://<your domain>/api/health`; it should return `{"status":"ok"}`. Sign in at `/login` with the admin account.

### Serverless (Vercel + Turso)

Use a [Turso](https://turso.tech) database (`DATABASE_URL=libsql://…`, `DATABASE_AUTH_TOKEN`) and run
`npm run db:seed` once from your machine against it. The rate limiter is per instance there, so it will not
limit effectively. Vercel's free plan is for non-commercial use only.

### Custom domain at name.com

In the domain's DNS records add what the host asks for: usually a `CNAME` for a subdomain such as
`reality.likya.studio`, or an `A` / `ALIAS` record for the bare domain. Remove any old `A`/`AAAA` record on the same
name first. HTTPS certificates are issued by the host automatically once DNS resolves (minutes to a few hours).

Before going public, read the limitations in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#known-limitations).

## More

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): structure, database schema, engine, safety and source policy, limitations.

Map data © OpenStreetMap contributors. Historical summaries are drawn from the sources listed in the app.
No licence has been chosen for this repository yet.
