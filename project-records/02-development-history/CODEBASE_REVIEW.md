# Codebase review

Static review of `main` at `ba8ad5f` on 16 December 2026, plus the database-free test runs listed in `TESTING_HISTORY.md`. Findings are numbered AUD-xx and tracked in `BUGS_AND_ISSUES.md`.

## Overall

The structure is sound and should **not** be rebuilt: role areas under `src/app`, a server-only data access layer that checks permissions on every call, pure permission rules in one file, Zod schemas shared by forms and server, database-level protections (double booking, append-only audit, undeletable consents), and tests named by acceptance ID. No page, component or shared library imports the database client directly. Every Server Action file validates input with Zod before calling the data layer.

## Findings

| ID | Severity | Evidence | Impact | Suggested fix | Blocks DB setup / release? |
|---|---|---|---|---|---|
| AUD-01 | High | `README.md` "Getting started" runs `npm install` before creating `.env`; `prisma.config.ts` uses `env("DATABASE_URL")`, which throws when unset; `postinstall` runs `prisma generate`. Reproduced: `prisma validate` with no `DATABASE_URL` → `PrismaConfigEnvError` | Fresh clone fails during `npm install` if the README is followed | Swap the README steps (copy `.env` first), and/or read `process.env.DATABASE_URL` without throwing in `prisma.config.ts` | **Blocks student setup** if steps are followed literally |
| AUD-02 | High | Integration test files import `@/server/db` at top level; `src/server/db.ts` throws on import without `DATABASE_URL`. Reproduced: 5 integration files fail with "DATABASE_URL is not set" instead of skipping | `npm test` reports failures on any machine without a test database, which is misleading | Import the database module lazily inside the skip-guarded block, or make the client lazy | Blocks a clean test run before DB setup |
| AUD-03 | Medium | `tests/unit/validation-and-helpers.test.ts` imports `currentDueDoses` from `src/server/dal/health-records.ts` and `takeRateLimit` from `src/server/ai/service.ts`; both modules open the database on import. Reproduced: the file fails without a database | Pure logic cannot be unit-tested on its own; unit suite is not database-independent | Move both pure functions into `src/lib/` (e.g. `vaccinations.ts`, `rate-limit.ts`) and import them from there | No (unit tests only) |
| AUD-04 | Medium | No password-reset or forgot-password flow anywhere in `src/` | Users (including staff with temporary passwords) who forget a password cannot recover; the platform admin cannot reset it either | Better Auth reset flow (needs email provider, OD-03) or an admin-triggered reset | No; release consideration |
| AUD-05 | Medium | `appointments_active_clinic_slot_key` unique index on (`clinicId`, `startsAt`) for PENDING/CONFIRMED | A clinic with several vets can only take one appointment per time slot | Confirm as a deliberate simplification, or add per-vet capacity | No |
| AUD-07 | Low | `visibilityFor` in `health-records.ts` treats a pet as linked by an appointment or a consultation, not a vaccination; `listClinicPatients` uses appointments/consents only | A clinic that only gave a vaccination under consent loses sight of its own record after withdrawal; patient list and access rule differ slightly | Include the clinic's own vaccinations and consultations in both | No |
| AUD-08 | Low | `grantConsent` checks for a current consent, then inserts; no database constraint | Two simultaneous grants (e.g. double submit) can create two active consents; withdrawing one leaves the other active | Partial unique index on (`petId`, `clinicId`) where `status = 'ACTIVE'`, or a transaction with re-check | No |
| AUD-09 | Low | `sendVaccinationReminders` marks `reminderSentAt` before calling `notify`, which swallows errors | If storing the notification fails, the reminder is never sent and only logged | Mark after a successful notification insert, inside a transaction | No |
| AUD-10 | Low | `cancelMyAppointment` / `rescheduleMyAppointment` notify only the owner | Clinic staff are not told about owner changes (they see them in the list) | Notify clinic staff or show a badge | No |
| AUD-11 | Low | `changeAppointmentStatus` puts the staff-entered cancellation reason into the owner's notification and email | Staff could type clinical details into an email | Form hint, or omit free-text reason from email | No |
| AUD-12 | Low | `package.json` has no `engines` field; Node ≥22 is stated only in the README | Older Node versions fail with unclear errors | Add `"engines": { "node": ">=22" }` | No |
| AUD-13 | Low | Vitest warns that `vitest.config.ts` uses ESM syntax in a file loaded as CommonJS (ISSUE-14) | Cosmetic | Rename to `vitest.config.mts` or set `"type": "module"` | No |

## Checked and found correct

- Owner-scoped queries include the owner in the `where` clause (`updateMany`/`findFirst`), so another owner's pet matches nothing.
- Malformed ids in URLs return "not found" (id columns are text, so no database error).
- Consultation creation checks the appointment belongs to the same pet and clinic and is not cancelled/no-show.
- Last active clinic administrator cannot be deactivated.
- Platform admin cannot change their own account status.
- Route calculation validates coordinates and clinic id; errors return generic messages.
- `poweredByHeader` disabled; no `dangerouslySetInnerHTML` in `src/`.
