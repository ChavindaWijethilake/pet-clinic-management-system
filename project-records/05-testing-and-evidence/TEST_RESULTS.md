# Test results

## Latest automated run

| Field | Value |
|---|---|
| Date | 16 December 2026 |
| Code | `main` at `ba8ad5f` |
| Environment | Windows 11, Node.js 26.7.0, local Prisma 7 development database, Chromium (Playwright) against `next dev` |
| Vitest (unit + integration) | **112 passed, 0 failed** (9 files) |
| Playwright (end-to-end) | **14 passed, 0 failed** |
| Lint / type check / build | Clean / clean / compiled successfully |

Per-test mapping: `TEST_CASES.md`. Full history: `02-development-history/TESTING_HISTORY.md`.

## Coverage of acceptance criteria

| Group | Automated | Partly automated | Not tested |
|---|---|---|---|
| TC-01..73 | 67 | 5 (TC-59, TC-60, TC-62 with stubbed AI; TC-66; TC-68) | 1 (TC-63, manual check needed) |
| SEC-01..10 | 10 | 0 | 0 |

## Defects found by testing

| ID | Severity | Status |
|---|---|---|
| BUG-001 | Low | Fixed and verified (`ba8ad5f`) |

## Manual tests

| Date | Tester | Browser | What was done | Expected | Actual | Result |
|---|---|---|---|---|---|---|
| 16 Dec 2026 | Development | Chromium (Playwright) | Platform admin suspends owner2; login with wrong password, then right password; admin reactivates | General error; then "not active" with no session | As expected | Pass |

Add new manual tests as rows. Do not record a manual test unless it was actually carried out.

## Not yet tested

Usability (NFR-03), responsive layouts on devices (NFR-04), browsers other than Chromium, performance, live AI service, real email delivery, deployed environment.
