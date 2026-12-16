# Database readiness review

Review of what the student's computer needs before a database is created. **No database was created, connected to, migrated or seeded for this review.** (Separately, the collaborator's machine already runs a local development database, used for the test runs in `TESTING_HISTORY.md`.)

Reviewed 16 December 2026 on `main` at `ba8ad5f`.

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

## Verdict

**ALMOST READY.** Remaining items before the student sets up a database:

1. Follow the corrected order: copy `.env.example` to `.env` **before** `npm install` (AUD-01). The records' setup guide (`03-my-responsibilities/MANUAL_ACTIONS_REQUIRED.md`) uses this order; the project README still needs the same fix.
2. Choose PostgreSQL route (a) or (b) above.
3. Expect `npm test` to show 5 failing integration files until `TEST_DATABASE_URL` is configured (AUD-02), or fix AUD-02 first.

The final verdict and exact PowerShell steps are part of the final check (prompt 5).
