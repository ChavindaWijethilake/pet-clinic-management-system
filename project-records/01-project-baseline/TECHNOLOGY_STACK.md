# Technology stack

Versions are taken from `package.json` and `package-lock.json` on `main` at `ba8ad5f` (16 Dec 2026).

| Area | Technology | Version | Decision status |
|---|---|---|---|
| Framework | Next.js (App Router, Server Actions, `proxy.ts`) | 16.5.1 | Confirmed (DEC-001) |
| UI library | React | 19.3.1 | Confirmed (DEC-001) |
| Language | TypeScript (strict) | 5.x | Confirmed (DEC-001) |
| Styling | Tailwind CSS | 4.3.3 | Confirmed (DEC-003) |
| Database | PostgreSQL | Local development server bundled with Prisma 7 | Confirmed (DEC-002) |
| ORM | Prisma ORM, with the `pg` driver adapter | 7.10.1 (pinned to 7.x) | Confirmed (DEC-002) |
| Authentication | Better Auth, email and password, database sessions | 1.7.x | Chosen 15 Dec 2026. The decision log still shows DEC-006 as "Pending" and needs updating. |
| Validation | Zod | 4.x | Confirmed in code |
| Maps | Leaflet with react-leaflet and OpenStreetMap tiles | Leaflet 1.9.4, react-leaflet 5 | Confirmed (DEC-004) |
| Routing | Own Dijkstra implementation with a binary heap, over a prepared OpenStreetMap road graph | n/a | Confirmed (DEC-005) |
| AI | External large-language-model API behind a provider-neutral interface (`src/server/ai/provider.ts`); one provider adapter is implemented; switched off unless configured | n/a | **Pending** (DEC-007): provider not formally confirmed |
| Email | Resend HTTP API when a key is set; otherwise messages are logged | n/a | **Pending** (DEC-008) |
| Hosting | Vercel (considered) | n/a | **Pending** (DEC-009) |
| Database hosting | Neon (considered) | n/a | **Pending** (DEC-010) |
| Unit and integration tests | Vitest | 5.1.2 | In use |
| End-to-end tests | Playwright | 1.66.0 | In use |
| Version control | Git and GitHub (`ChavindaWijethilake/pet-clinic-management-system`) | n/a | In use |

## Technologies that must not be added without approval

Express or another separate back end, MongoDB, microservices, vector databases, additional CSS frameworks.

## Notes

- Never run a bare `npm i prisma`: npm currently installs a Prisma 8 pre-release with a different workflow. Use `npm i -D prisma@7`.
- In Next.js 16, `middleware.ts` is called `proxy.ts`. It only does an early redirect for signed-out visitors; real permission checks are in `src/server/dal/`.
