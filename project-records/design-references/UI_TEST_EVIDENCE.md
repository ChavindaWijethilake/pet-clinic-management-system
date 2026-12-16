# UI test evidence

All tests run on 16 December 2026 on `feature/ui-ux-redesign`. "Not tested" means the test was not run; it does not mean it fails.

| # | Test | Page / component | Method | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|---|---|
| T1 | TypeScript check | Whole project | `npx tsc --noEmit` | No errors | No errors | Pass | Command output (session) |
| T2 | Lint | Whole project | `npm run lint` | No errors or warnings | None | Pass | Command output |
| T3 | Unit tests | `src/lib`, validation, helpers | `npx vitest run tests/unit` | All pass | 5 files, 54 tests pass | Pass | Command output |
| T4 | `shiftDate` across month and year | `src/lib/ui-dates.ts` | Unit test | `2027-01-31` + 1 → `2027-02-01`; `2027-01-01` − 1 → `2026-12-31`; leap day 2028 | As expected | Pass | `tests/unit/ui-dates.test.ts` |
| T5 | `longDate` format | `src/lib/ui-dates.ts` | Unit test | "Monday, 11 January 2027" | As expected | Pass | `tests/unit/ui-dates.test.ts` |
| T6 | `dueVaccines` uses latest dose, overdue/soon/later | `src/lib/ui-dates.ts` | Unit tests (4) | Older doses ignored (names compared case-insensitively); overdue, due within 30 days and later classified; due today counts as due soon; no next due date left out | As expected | Pass | `tests/unit/ui-dates.test.ts` |
| T7 | Production build | Whole project | `next build`, database address unreachable | Builds | Builds, 43 routes | Pass | Command output |
| T8 | Gallery hidden in production | `/ui-preview` | `next start`, `curl` | 404 | 404 (`/login` 200) | Pass | Command output |
| T9 | Login renders signed out | `/login` | Fresh Playwright context | 200, form visible | 200, form visible | Pass | `login-desktop-1440.png`, `login-mobile-390.png` |
| T10 | Register renders signed out | `/register` | Fresh Playwright context | 200 | 200 | Pass | `register-*.png` |
| T11 | Unknown URL | `/does-not-exist` | Fresh Playwright context | 404 status and page | 404 | Pass | `not-found-mobile-390.png` |
| T12 | Mobile drawer opens and traps focus | `MobileNav` | Playwright click + `document.activeElement` | Dialog open, focus on Close | Open; focus "Close menu" | Pass | `ui-mobile-nav-drawer-390.png` |
| T13 | Drawer closes with Esc and returns focus | `MobileNav` | Key press Escape | Closed; focus on Menu | Closed; focus "Menu" | Pass | Session output |
| T14 | Confirmation dialog safe default | `ConfirmButton` | Click, read focus | Focus on cancel button | Focus "Keep sharing" | Pass | `ui-confirm-dialog-desktop-1440.png` |
| T15 | Confirmation dialog Esc | `ConfirmButton` | Key press Escape | Closes, nothing submitted | Closed | Pass | Session output |
| T16 | Tabs keyboard | `Tabs` in `HealthHistory` | Click tab, Arrow Right | Next tab selected and focused; other panels hidden | "Consultations" selected; 1 of 3 panels visible with 2 items | Pass | Session output |
| T17 | No horizontal scrolling on phone | Gallery | `scrollWidth` at 390 px | 390 | 390 | Pass | `ui-gallery-mobile-390.png` |
| T18 | Integration tests | DAL, server actions | `vitest run tests/integration` | — | Need `TEST_DATABASE_URL` | Not tested | `DATABASE_READINESS_REVIEW.md` |
| T19 | E2E tests (incl. updated archive selector) | All roles | `npm run test:e2e` | — | Need seeded database | Not tested | — |
| T20 | Confirmation dialogs submit real actions | Archive, withdraw, cancel, deactivate, suspend | Manual or E2E | — | Need database | Not tested | — |
| T21 | Signed-in pages at 390 / 1440 px | Owner, clinic, admin | Manual | — | Need database | Not tested | — |
| T22 | Screen reader | All | NVDA or Narrator | — | Not done | Not tested | — |
