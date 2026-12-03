# Architecture

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, React 19, Turbopack), TypeScript throughout |
| Styling | Tailwind CSS v4 |
| Database | SQLite through libSQL (`@libsql/client`), Drizzle ORM, SQL migrations in `drizzle/` |
| Validation | Zod on every API input |
| Map | MapLibre GL behind an adapter, with an SVG fallback |
| AI | Provider abstraction: scripted (offline) and Anthropic Claude |
| Tests | Vitest (unit, integration), Playwright (end-to-end) |

## Layout

```
src/
  engine/      Pure story engine: types, run/choose logic, graph validator. No I/O.
  content/     Built-in content as code: places, sources, facts, characters, ten missions.
  db/          Schema, client, migration runner, seeder.
  services/    Business logic: missions, world (places, check-in), dialogue, journal,
               account, achievements, analytics, admin.
  ai/          Provider interface, scripted and Anthropic providers, answer guard.
  map/         Provider config, MapLibre view, schematic fallback map.
  lib/         Auth, password hashing, HTTP helpers, rate limit, geo maths, validation, i18n.
  app/         Pages and 33 API route handlers.
  components/  Client components (story player, map explorer, forms, admin editor).
tests/
  unit/         Engine, content rules, library helpers.
  integration/  Route handlers called directly against a scratch database.
  e2e/          Browser tests against a production build.
```

Request flow: page or client component → `/api/*` route handler (wrapped by `route()`, which handles
errors, same-origin checks and JSON) → Zod schema → service → Drizzle → SQLite.

## Story engine

A mission is a graph of scenes. Each scene may grant clues on entry, offer choices, or route automatically.
Choices and routes carry **conditions** (flags, clues held, trust in a character, score, checked in on site,
missions completed) and **effects** (set or clear flags, grant clues, change trust, add score).

- The engine is a set of pure functions. The same choices always produce the same state.
- The server holds the run state. The browser only sends a choice key; the server checks that the choice
  exists in the current scene and that its conditions are met, then stores the new state.
- `validateGraph` walks every reachable state of a mission and reports missing scenes, dead ends,
  unreachable scenes, states where every choice is locked, routes with no fallback, unknown clues,
  and missions with fewer than five clues or three decision points. It runs in the test suite for all
  ten missions and is available per mission in the content studio.

## AI characters

`generateReply` builds a prompt from the character's persona, the topics they may discuss, the clues the
player holds, and a list of **secret terms** tied to clues not yet found. The Anthropic provider is used when
`ANTHROPIC_API_KEY` is set; otherwise, or on any failure or timeout, the scripted provider answers from
authored lines. Every reply passes a guard that replaces it with an in-character deflection if it contains a
locked secret term. Characters are fictional and are presented as such.

## Database

SQLite, 23 tables, created by `drizzle/0000_init.sql`.

| Group | Tables |
| --- | --- |
| Accounts | `users`, `sessions` |
| Places and history | `locations`, `routes`, `historical_sources`, `historical_facts` |
| Story content | `characters`, `missions`, `scenes`, `scene_choices`, `evidence`, `evidence_links` |
| Player state | `player_missions`, `player_evidence`, `dialogue_messages`, `check_ins`, `saved_locations`, `player_achievements`, `activity_days` |
| Platform | `achievements`, `content_revisions`, `translations`, `analytics_events` |

All player tables cascade from `users`, so deleting an account removes everything about that player.

Changing the schema: edit `src/db/schema.ts`, run `npm run db:generate`, commit the new file in `drizzle/`,
then `npm run db:migrate`. `npm run db:seed` is idempotent; it does not overwrite content edited in the
studio unless run with `-- --force`.

## Security and privacy

- Passwords are hashed with scrypt. Sessions are random tokens; only their SHA-256 hash is stored.
  The cookie is `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- State-changing requests must come from the app's own origin. Sign-in, registration and dialogue are rate limited.
- Roles: `player`, `editor`, `admin`. Editors manage content; only admins manage users. Checked on the server
  for every admin page and API route.
- Check-ins store the place, time and method only. Coordinates are used once to test the geofence and discarded.
  A player's location is never shown to anyone else.
- Analytics events carry no user id. Reports withhold groups smaller than `ANALYTICS_MIN_COHORT`.
- No secrets are in the code. Configuration comes from the environment (`.env.example` lists every variable).

## History and safety policy

- Each historical fact row points to a source row with a URL, an access date (11 November 2026) and a
  verification level. `direct` means the statement was read on the cited page. `indirect` marks two sources
  (the UNESCO tentative-list entry for Aspendos and a Daily Sabah report) whose content was taken from
  secondary summaries because the original pages could not be fetched; these are labelled in the app.
- Opening hours and ticket prices are deliberately not stated as facts; the app tells visitors to check the
  official site, because those details change.
- Places with access restrictions carry a closure note and switch to a remote alternative.
- Missions contain no step that requires entering a closed area, climbing, night visits, or touching remains.

## Known limitations

These are not done, and why:

1. **Not deployed.** No production deployment was made; that needs your hosting account and approval.
2. **Rate limiting is in memory**, so it applies per server process. A multi-instance deployment needs a shared
   store such as Redis.
3. **The Content-Security-Policy allows inline scripts** (`'unsafe-inline'`), because Next.js bootstraps pages with
   small inline scripts. It still restricts frames, forms, base URI, connections and images to the app and the map
   tile hosts. A nonce-based policy would be stricter. If you use a custom map style host, add it in `next.config.ts`.
4. **Two history sources are `indirect`** (see above) and should be re-read at the original before launch.
5. **Unknown mission or place pages return HTTP 200 with the not-found screen**, because pages stream.
   The API returns a real 404.
6. **The live map is not covered by automated tests.** It was checked by hand against OpenStreetMap tiles;
   the end-to-end run uses the fallback map so it does not depend on the network.
7. **The Claude dialogue path was not exercised against the live API** (no key was available). It is covered
   by tests with a stand-in provider, including the fallback and the answer guard.
8. **Content studio field labels are in English only.** The rest of the interface is bilingual.
9. **No in-app QR scanner.** QR codes open a check-in link with the phone's own camera app.
10. **No licence file.** One should be chosen before accepting outside contributions.
