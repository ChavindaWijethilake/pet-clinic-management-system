# How to continue

## Starting a working session

1. Read `CURRENT_PROJECT_STATUS.md` and `03-my-responsibilities/NEXT_STEPS.md`.
2. Update local code: `git switch main && git pull`.
3. Start the database and app (`03-my-responsibilities/MANUAL_ACTIONS_REQUIRED.md`, section A): `npx prisma dev start pet-clinic`, then `npm run dev`.
4. Create a branch for the work: `git switch -c feature/<short-name>` (or `fix/…`, `docs/…`).

## Finishing a working session

1. Run the checks: `npm run lint && npm run typecheck && npm test` (and `npx playwright test` if pages changed).
2. Update the records in the same branch:
   - `02-development-history/DEVELOPMENT_LOG.md` — new entry (date, task, reason, files, what was done, decisions, tests and results, problems, commit, student actions).
   - `02-development-history/TESTING_HISTORY.md` — the test numbers from the output.
   - `IMPLEMENTATION_PROGRESS.md`, `BUGS_AND_ISSUES.md`, `TECHNICAL_DECISIONS.md` — if affected.
   - `03-my-responsibilities/MY_TASKS.md` — any new student action.
   - `06-handover/CURRENT_PROJECT_STATUS.md` and `HANDOVER.md` — after significant sessions.
   - `04-academic-report/` — only when the change affects report content (design finalised, feature verified, tests completed, new limitation).
3. Commit with a conventional message (`feat:`, `fix:`, `docs:`, `test:`…), push the branch, open a pull request, merge into `main` when reviewed. Never force-push `main`.

## Code map (for understanding and the viva)

| Where | What |
|---|---|
| `src/app/(public)`, `(auth)`, `owner`, `clinic`, `admin`, `account` | Pages and Server Actions per role |
| `src/app/api/` | HTTP endpoints: authentication, free slots, route calculation, reminder job |
| `src/server/dal/` | All data access, each function checks permissions first |
| `src/server/permissions.ts` | The role, clinic, ownership and consent rules |
| `src/server/auth.ts` | Login, sessions, current user |
| `src/server/audit.ts`, `notify.ts`, `reminders.ts`, `routing.ts`, `ai/` | Audit log, notifications, reminder job, route calculation, AI |
| `src/lib/` | Shared validation, scheduling and Dijkstra |
| `prisma/schema.prisma`, `prisma/seed.ts` | Database model and demo data |
| `tests/`, `e2e/` | Automated tests (named by spec ID) |
