# UI implementation log

A running log of UI work, newest last. Each entry records the pages or components affected, the files, the design decision, the reference, whether it was adapted or created independently, what was actually tested, and outstanding issues.

Status words follow `project-records/README.md` (Verified / Implemented / Unverified …).

## 2026-12-16: Phase 1, research and specification

- **Branch:** `feature/ui-ux-redesign`, created from `main` at `6b8d270`, with `feature/visitor-page-illustrations` (PR #2) and `docs/codebase-audit` merged in. The redesign builds on the new home page, and the audit already holds the database-readiness review.
- **Work:** existing UI audit (every `page.tsx`, layout and shared component read); reference research (REF-01–REF-14); colour contrast calculation.
- **Files:** `UI_REFERENCE_REGISTER.md`, `DESIGN_SYSTEM.md`, `UI_PAGE_REFERENCE_MAPPING.md`, `SHADCN_COMPATIBILITY_REVIEW.md`, `ASSET_AND_ATTRIBUTION_REGISTER.md`, this log.
- **Findings carried into implementation:**
  1. Contrast failures: `muted` on canvas 4.38:1; error text 3.96:1; "open now" text 4.25:1; input borders 1.24:1.
  2. Sensitive actions without confirmation: withdraw consent, archive pet, suspend clinic/user, deactivate staff, clinic-side cancel. This contradicts design guide §13.
  3. The mobile menu (`<details>`) does not close after navigation, and the public header hides "Clinic map" on phones.
  4. Status badges are colour-only.
  5. Dashboards lead with large statistics.
- **Tests:** none yet (documentation only).
- **Database:** none created or connected.

## 2026-12-16: Phase 2, implementation

Order followed: foundation → owner area → clinic area → platform administration → public pages and account → component gallery → checks. Server code (`src/server/**`), server actions, API routes and the Prisma schema were **not** changed. Labels that the E2E tests select by (for example "Log in", "Create account", "Log out", "Add pet", "Request appointment", "Confirm", the pet name as the page heading) were kept.

### 2a. Foundation

| Component | Files | Decision | Reference | Adapted / independent |
|---|---|---|---|---|
| Tokens | `src/app/globals.css` | New `surface`, `subtle`, `line-strong` and `success/warning/danger -ink / -soft` tokens; `muted` darkened to `#5f6e73`. Dialog backdrop, drawer slide-in, reduced-motion and print rules. | GUIDE palette, REF-13 (1.4.3, 1.4.11) | Independent |
| UI kit | `src/components/ui.tsx` | Button sizes, `CardHeader` with icon, `StatRow` (compact statistics), `DetailList`, `StatusBadge` (icon + text), `FieldGroup` (fieldset, optional step number), table caption. All earlier exports kept. | REF-07 (component patterns), REF-02 | Pattern adapted, code independent |
| Icons | `package.json` | `lucide-react` 1.92.0, exact version. | REF-12 | Library used under ISC |
| Confirmation | `src/components/confirm-button.tsx` | Native `<dialog>` inside the existing form; the confirm button is a real submit button, so the server action is unchanged. Safe choice has focus. | REF-08 (Alert Dialog pattern), GUIDE §13 | Pattern adapted, code independent |
| Tabs | `src/components/tabs.tsx` | WAI-ARIA tabs: roving tabindex, arrow/Home/End keys. | REF-04 (filter by type) | Independent |
| Navigation | `app-shell.tsx`, `mobile-nav.tsx`, `nav-link.tsx`, `public-header.tsx` | Sidebar from `lg` with icons and a context block; native `<dialog>` drawer below `lg` that closes on navigation, Esc and backdrop click. Unread count badge on Notifications. | GUIDE §4, REF-02 | Independent |
| Patient display | `pet-identity.tsx`, `health-history.tsx`, `status-timeline.tsx` | Pet header with species avatar; due vaccinations separate from history; filterable timeline; consultations grouped as reason / findings / assessment / plan; records from other clinics marked "Shared record". | REF-01 (SOAP), REF-02 (Health Card), REF-03, REF-04 | Adapted structure, independent code |
| Scheduling display | `clinic-agenda.tsx`, `appointment-list.tsx`, `appointment-date.tsx` | Day agenda rows (time, patient, owner, reason, vet, status), stacked on phones; date blocks for owner lists. | REF-06, REF-01 | Adapted structure, independent code |
| Date helpers | `src/lib/ui-dates.ts`, `tests/unit/ui-dates.test.ts` | `shiftDate`, `longDate`, `dueVaccines` (latest dose per vaccine). | — | Independent |

### 2b. Pages

- **Owner:** layout, dashboard, pets, pet profile (archive confirmation), add/edit pet, appointments, appointment detail, booking (three numbered steps), record sharing (withdraw confirmation, separate history), assistant, notifications, dog-registration help.
- **Clinic:** chooser, layout, "Today" dashboard, appointments (day navigation, filter chips), appointment detail (cancel confirmation with optional reason), patients, patient chart, consultation and vaccination forms, staff (deactivate confirmation), clinic profile, activity log.
- **Admin:** layout, overview, clinics, clinic detail (suspend confirmation), users (suspend confirmation, empty state), audit log.
- **Public and account:** header, clinic directory (result count), clinic profile (open-now line, today's hours highlighted, phone and email links), map page, route-finder buttons, login and register (two-panel layout from `lg`), account, 404, error page.
- **Behaviour change to note:** on the sharing page, a consent whose expiry date has passed but whose status is still ACTIVE was previously shown with a Withdraw button. It now appears only in "Sharing history". Server-side access checks already treat expired consents as inactive, so access is unchanged.

### 2c. Component gallery and screenshots

- `src/app/ui-preview/page.tsx`: development-only page (`notFound()` in production) showing the shared components with fictional data. It reads and writes nothing. It exists so the design can be checked without a database.
- Screenshots in `screenshots/` (see `UI_EVIDENCE_REGISTER.md`).

### 2d. Defects found during review and fixed

| Defect | Fix |
|---|---|
| Sidebar background stopped at the viewport height on long pages | Outer column carries the background; inner part is sticky (`app-shell.tsx`). |
| Appointment rows truncated the clinic name on 390 px phones | Pet avatar hidden below `sm` (`appointment-list.tsx`). |
| Keyboard focus invisible on the time-slot radios (radio is visually hidden) | Visible outline on the label via `has-[:focus-visible]` (`slot-picker.tsx`). |
| Contrast failures listed in Phase 1 | Fixed through the tokens above. |

### 2e. Tests

See `UI_REVIEW_AND_TEST_RESULTS.md` and `UI_TEST_EVIDENCE.md`.

### 2f. Outstanding

- Pages that need a database (all signed-in pages with real data) were **not** viewed in a browser in their final form. Their code passes typecheck, lint and the production build; their components were viewed in the gallery.
- The E2E and integration suites need a database and were not run.
