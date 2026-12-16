# Database readiness review

Review of what the student's computer needs before a database is created. **No database was created, connected to, migrated or seeded for this review.** (Separately, the collaborator's machine already runs a local development database, used for the test runs in `TESTING_HISTORY.md`.)

Reviewed 16 December 2026 on `main` at `ba8ad5f`, re-checked the same day on `feature/ui-ux-redesign` (section below).

## Configuration inspected

| Item | Finding |
|---|---|
| Node.js | Not declared in `package.json` (no `engines`, AUD-12). README says 22 or later. Developed on Node 26.7.0. |
| Package manager | npm 11 with `package-lock.json`. npm 11 blocks install scripts until approved; `package.json` pre-approves `prisma`, `@prisma/engines` and `esbuild`. |
| Prisma | `prisma` 7.10.1 and `@prisma/client` 7.x, pinned to major 7. Client generated to `src/generated/prisma` (git-ignored). |
| Generation sequence | `postinstall` runs `prisma generate`, which loads `prisma.config.ts`. That file calls `env("DATABASE_URL")`, which **throws when the variable is unset** (reproduced). So `.env` must exist before `npm install` (AUD-01). |
| Schema | 16 models, 13 enums, UUID string ids, explicit `onDelete` (Restrict for healthcare history). |
| Migrations | One: `20261215174640_init`. Includes hand-written SQL: partial unique index for active appointment slots, append-only audit trigger, consent no-delete trigger. These require PostgreSQL (not SQLite or MySQL). |
| `.env.example` | Contains placeholders for every variable, including a non-empty placeholder `DATABASE_URL`, so copying it first makes `npm install` succeed. |
| Shadow database | Needed only for `prisma migrate dev` (creating new migrations). `prisma migrate deploy` (applying migrations) does not need it. |
| Seed | `prisma db seed` → `tsx prisma/seed.ts`. Idempotent (upserts with fixed ids). Refuses to run when `NODE_ENV=production`. Fictional data only. |
| Test database | `TEST_DATABASE_URL`, separate database or a separate schema (`?schema=pc_test`); `src/server/db.ts` honours `?schema=`. Migrations must be applied to it separately. Without it, integration test files currently **fail instead of skipping** (AUD-02). |
| Local PostgreSQL options | (a) Install PostgreSQL 16+ for Windows; or (b) use Prisma's bundled local server: `npm run db:dev` (single-database server; use `template1` and the separate shadow port). |

## Re-check after the UI redesign (16 December 2026, branch `feature/ui-ux-redesign`)

The redesign changed no database-related file: `prisma/schema.prisma`, `prisma/migrations/`, `prisma.config.ts`, `prisma/seed.ts`, `src/server/db.ts` and `.env.example` are unchanged. One runtime dependency was added (`lucide-react`, icons only, no install script). Checks made again:

| Item | Result |
|---|---|
| README setup order | Still runs `npm install` **before** `cp .env.example .env` (README lines 58–59). Following it on a clean machine fails at `postinstall` → `prisma generate` → `env("DATABASE_URL")`. **AUD-01 open.** |
| Tests without a test database | Ran `vitest run` with `DATABASE_URL` and `TEST_DATABASE_URL` empty: 5 integration files **fail at import** ("DATABASE_URL is not set") instead of skipping, and so does `tests/unit/validation-and-helpers.test.ts` (it imports a data-access module that creates the client on load). 4 files and 39 tests passed. **AUD-02 and AUD-03 open.** |
| `.env` ignored | `.gitignore` line 34 (`.env*`) covers `.env`; it is not tracked. |
| Migrations | One migration (`20261215174640_init`), PostgreSQL only. |
| Seed | Present, idempotent, fictional data. |
| Node version | Still not declared (`engines` missing, AUD-12). |
| PostgreSQL on the student's computer | Not yet chosen or installed. |

## Verdict

**NOT READY.** The schema, migration, seed and environment template are in place, but a database should not be set up until these are done:

1. **Fix the README order (AUD-01):** copy `.env.example` to `.env` and fill in `DATABASE_URL` **before** `npm install`. Until then, follow `03-my-responsibilities/MANUAL_ACTIONS_REQUIRED.md`, which already uses the right order.
2. **Choose and install PostgreSQL** (route (a) or (b) above).
3. **Decide on AUD-02 / AUD-03:** either make the database-dependent test files skip cleanly without `TEST_DATABASE_URL`, or create the separate test database and apply migrations to it. Until then `npm test` reports failures that are not real defects.
4. Optional: add `"engines": { "node": ">=22" }` (AUD-12).

When items 1–3 are done the verdict can change to READY. No database was created, connected to or migrated for this review.
