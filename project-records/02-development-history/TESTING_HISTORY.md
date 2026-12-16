# Testing history

Every recorded test run, newest first. Numbers are copied from the actual command output. **All runs below were on the collaborator's development machine. None has been repeated on the student's computer**, which has no database configured yet (see `03-my-responsibilities/MANUAL_ACTIONS_REQUIRED.md`). Environment for all runs: Windows 11, Node.js 26.7.0, local Prisma 7 development database (integration tests in schema `pc_test`), Playwright with Chromium against `next dev` on `localhost:3000`, demonstration seed loaded.

| Date | Commit / state | Command | Result |
|---|---|---|---|
| 16 Dec 2026 | `feature/ui-ux-redesign` (UI redesign, before commit) | `npx tsc --noEmit`, `npm run lint` | Clean |
| 16 Dec 2026 | same | `npx vitest run tests/unit` (`.env` present, no connection opened) | **54 passed / 54**, 5 files (6 new tests in `ui-dates.test.ts`) |
| 16 Dec 2026 | same, `DATABASE_URL` pointed at an unreachable address | `next build` | Compiled successfully |
| 16 Dec 2026 | same | `next start` + request to `/ui-preview` | 404 (development gallery hidden in production) |
| 16 Dec 2026 | same, no database variables | `vitest run` | 4 files / 39 tests passed; 6 files failed to load (AUD-02, AUD-03, unchanged) |
| 16 Dec 2026 | same | Browser checks (Playwright, Chromium): login, register, 404, development gallery; drawer, dialog and tabs keyboard checks | As expected; details in `design-references/UI_TEST_EVIDENCE.md` |
| 16 Dec 2026 | same | Integration and E2E suites | **Not run** (need a database) |
| 16 Dec 2026 | `ba8ad5f`, **no database configured** (`DATABASE_URL` and `TEST_DATABASE_URL` unset, no `.env` loaded) | `npx vitest run tests/unit` | 3 files passed (33 tests); **1 file failed to load** (`validation-and-helpers.test.ts`: "DATABASE_URL is not set", AUD-03) |
| 16 Dec 2026 | same, no database | `npx vitest run tests/integration` | **5 files failed to load** ("DATABASE_URL is not set") instead of skipping (AUD-02) |
| 16 Dec 2026 | same, no database | `npx prisma validate` | Failed: `PrismaConfigEnvError` for `DATABASE_URL` (AUD-01) |
| 16 Dec 2026 | `ba8ad5f` (before commit) | `npm run lint` | Clean |
| 16 Dec 2026 | `ba8ad5f` | `npm run typecheck` | Clean |
| 16 Dec 2026 | `ba8ad5f` | `npm test` (Vitest) | **112 passed / 112**, 9 files |
| 16 Dec 2026 | `ba8ad5f` | `npx playwright test` | **14 passed / 14** |
| 16 Dec 2026 | `ba8ad5f` | `npm run build` | Compiled successfully |
| 16 Dec 2026 | `ba8ad5f` | Regression check: new login test run against the previous login code | 1 failed / 10 (expected: proves the test detects BUG-001) |
| 16 Dec 2026 | `ba8ad5f` | Manual check in the running app (suspend owner2, wrong then right password, reactivate) | Behaved as expected |
| 16 Dec 2026 | `8390ff5` | lint, typecheck, build | Clean |
| 16 Dec 2026 | `8390ff5` | `npm test` | **102 passed / 102**, 8 files |
| 16 Dec 2026 | `8390ff5` | `npx playwright test` | **13 passed / 13** (one earlier run failed because of a test-script error, fixed before the recorded run) |
| 16 Dec 2026 | `5c81fef` (start of day) | `npm test` | **66 passed / 66**, 6 files |

## Not yet run

- Usability testing with users.
- Cross-browser testing (only Chromium has been used).
- Device / responsive testing.
- Live AI service testing.
- Real email delivery.
- Performance testing.
- Testing on a deployed environment.
