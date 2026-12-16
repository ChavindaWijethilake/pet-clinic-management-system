# Pet Clinic Management System

A multi-clinic veterinary platform for the Kandy and Katugastota area. Pet owners keep one profile per pet, book appointments at participating clinics and decide which clinics may see their pet's health history. Clinics manage their schedule, staff and clinical records. A platform administrator registers clinics and manages accounts.

Final-year individual project (BSc Top-Up, Kingston University). All clinics, people and records in the demo data are fictional.

## Features

| Area | What it does |
| --- | --- |
| Accounts and roles | Email/password sign-in. Roles: pet owner, clinic administrator, veterinarian, clinic assistant and platform administrator. Clinic roles are per clinic. |
| Pets | Pet profiles with basic details, a microchip number and notes. Pets are archived, never deleted. |
| Appointments | Owners book free slots from each clinic's opening hours. Clinics confirm, complete, cancel or mark no-shows, and can assign a vet. Owners can cancel or reschedule up to 2 hours before. Double booking is blocked in the database. |
| Health records | Vets record consultations and vaccinations. Each clinic sees only its own records unless the owner shares more. |
| Record sharing | Owners give a clinic access to records written elsewhere (full history or vaccinations only, with an optional end date) and can withdraw it at any time. Withdrawn consents are kept for the history. |
| Reminders and notifications | In-app notifications, with email sent when an email provider is configured. A daily job reminds owners about vaccinations that are due soon or overdue. |
| Clinic map and routes | OpenStreetMap map of the clinics. The route finder gives the **shortest road distance** using Dijkstra's algorithm over a prepared road graph. It does not consider traffic or travel time. |
| Dog registration help | A checklist of the information an owner is likely to need to register a dog with the local authority. It is a preparation aid only: it does not register dogs or issue anything. |
| AI support (optional) | A general pet-care assistant for owners, and a summary of a pet's history for vets to review. AI output is labelled and is not veterinary advice. Turned off unless configured. |
| Audit log | Record views, access denials, consent changes and administrative actions are logged. Log entries cannot be changed or deleted. |

## Technology

- Next.js 16 (App Router, Server Actions), React 19, TypeScript, Tailwind CSS 4
- PostgreSQL with Prisma 7
- Better Auth for authentication
- Zod for validation
- Leaflet with OpenStreetMap tiles
- Vitest and Playwright for tests

## Project structure

```
prisma/              schema, migrations and demo seed
data/road-graph.json prepared road graph for the route finder
scripts/             road graph builder
src/app/             pages, layouts, Server Actions and route handlers
  (public)/          clinic directory and map (no login needed)
  (auth)/            login and registration
  owner/ clinic/ admin/ account/
  api/               auth, available slots, route calculation, reminder job
src/server/          server-only code
  dal/               data access: every read and write checks permissions here
  permissions.ts     role and consent rules
  auth.ts audit.ts notify.ts routing.ts reminders.ts ai/
src/lib/             shared helpers (validation, scheduling, routing algorithm)
src/components/      UI components
tests/unit/          unit tests
tests/integration/   tests against a real database
e2e/                 browser tests
```

## Getting started

Requirements: Node.js 22 or later and a PostgreSQL database.

```bash
npm install
cp .env.example .env        # then fill in the values
npx prisma migrate deploy   # create the tables
npm run db:seed             # optional: load the demo data
npm run dev                 # http://localhost:3000
```

For local development without installing PostgreSQL, `npm run db:dev` starts Prisma's local database. Then use:

```
DATABASE_URL="postgres://postgres:postgres@localhost:51214/template1?sslmode=disable"
SHADOW_DATABASE_URL="postgres://postgres:postgres@localhost:51215/template1?sslmode=disable"
```

This local server holds a single database, so the shadow database must use its separate port.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `SHADOW_DATABASE_URL` | Separate database used by `prisma migrate dev` |
| `BETTER_AUTH_SECRET` | Long random secret for signing sessions |
| `BETTER_AUTH_URL` | Public URL of the app |
| `RESEND_API_KEY`, `EMAIL_FROM` | Optional. Without a key, emails are logged to the console instead of sent |
| `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL` | Optional. AI features stay off unless a provider and key are set |
| `CRON_SECRET` | Protects the vaccination reminder endpoint |
| `TEST_DATABASE_URL` | Separate database or schema used by integration tests |

### Demo accounts

The seed creates one account for each role (all `@example.com`):

| Email | Role |
| --- | --- |
| `admin@example.com` | Platform administrator |
| `clinicadmin1@example.com`, `clinicadmin2@example.com` | Clinic administrators (Kandy, Katugastota) |
| `vet1@example.com`, `vet2@example.com` | Veterinarians (Kandy, Katugastota) |
| `assistant1@example.com`, `assistant2@example.com` | Clinic assistants (Kandy, Katugastota) |
| `owner1@example.com`, `owner2@example.com` | Pet owners |

They share a development-only password, defined in `prisma/seed.ts`. The seed refuses to run when `NODE_ENV=production`. Running it again updates the demo records without duplicating them, and it never deletes data.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` / `npm run typecheck` | Static checks |
| `npm run test:unit` | Unit tests |
| `npm run test:integration` | Integration tests (needs `TEST_DATABASE_URL` with migrations applied) |
| `npm test` | Unit and integration tests |
| `npm run test:e2e` | Browser tests (needs the demo seed) |
| `npm run db:migrate` / `npm run db:seed` | Database migrations and demo data |
| `npm run routes:build` | Rebuild the road graph from the saved OpenStreetMap extract |

### Test database

Integration tests never touch the main database. Point `TEST_DATABASE_URL` at a separate database, or at a separate schema with `?schema=pc_test`, and apply the migrations to it:

```bash
DATABASE_URL="<test database url>" npx prisma migrate deploy
```

## Vaccination reminders

`GET /api/cron/vaccination-reminders` with the header `Authorization: Bearer <CRON_SECRET>` sends one reminder for each vaccination that is due within 7 days or overdue. Each reminder is sent only once, so it is safe to call the endpoint daily from any scheduler.

## Route finder

The road graph covers the area between latitude 7.25 and 7.36 and longitude 80.58 and 80.66 (Kandy, Katugastota and Peradeniya). `scripts/build-road-graph.ts` downloads the roads from OpenStreetMap (or reuses the saved extract with `--offline`). It joins road segments at junctions, respects one-way streets and keeps the largest connected network. At request time the start and the clinic are snapped to the nearest road node (within 1.5 km), and Dijkstra's algorithm with a binary heap finds the shortest path.

Map data © OpenStreetMap contributors, available under the Open Database License.

## Security notes

- Each page checks the session, and so does every data-access function. The proxy only redirects users who are not logged in.
- Records a user may not see return "not found", so their existence is not revealed.
- Platform and clinic administrators cannot read clinical records. Assistants can manage appointments but not clinical data.
- Cross-clinic access requires a current consent from the owner, and every view of shared records is logged.
- Sign-in and registration are rate limited.
- The database blocks overlapping active bookings and prevents audit log entries and consent records from being changed or removed.
