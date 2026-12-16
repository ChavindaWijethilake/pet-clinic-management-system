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

## Implementation order (planned)

1. Foundation: tokens, `ui.tsx`, icons, `AppShell` + `MobileNav`, `ConfirmDialog`, `Tabs`, `PetAvatar`/`PetIdentity`, `StatusBadge`.
2. Owner area.
3. Clinic area.
4. Platform administration.
5. Public pages and account.
6. Component gallery (development only) for screenshots without a database.
7. Checks: typecheck, lint, unit tests, build, screenshots.
