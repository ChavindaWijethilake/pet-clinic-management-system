# Technical decisions

## Made

| ID | Date | Decision | Reason | Decided by |
|---|---|---|---|---|
| TD-01 | 15 Dec 2026 | Authentication with **Better Auth** (email and password, sessions stored in the database) | Auth.js is in maintenance mode; Better Auth integrates with Prisma and has built-in rate limiting | Student/team (the decision log `DEC-006` still says "Pending" and must be updated) |
| TD-02 | 15 Dec 2026 | **Pin Prisma to 7.x** | npm's default is a Prisma 8 pre-release with a different workflow | Student/team |
| TD-03 | 15 Dec 2026 | **Next.js 16** with authorisation in a server-only data access layer; `proxy.ts` only redirects signed-out visitors | Every read and write is checked on the server, never only in the UI | Student/team |
| TD-04 | 15 Dec 2026 | Roles: platform role on the user (PLATFORM_ADMIN, PET_OWNER, CLINIC_STAFF); clinic roles per clinic (CLINIC_ADMIN, VET, ASSISTANT), one user may hold several | Resolves the spec conflict between `UserRole` and `ClinicStaff.roleId`; allows an admin who is also a vet | Default, not objected to |
| TD-05 | 15 Dec 2026 | Appointments: 30-minute slots; PENDING → CONFIRMED → COMPLETED, plus CANCELLED and NO_SHOW; clinic confirms; owner may cancel/reschedule up to 2 h before; rescheduling returns to PENDING; 60-day booking window; one active booking per slot, enforced in the database | The spec left these open | Default, not objected to |
| TD-06 | 15 Dec 2026 | Consent: granted by the owner per pet and clinic; scope FULL_HISTORY or VACCINATIONS_ONLY; optional expiry; withdrawal sets WITHDRAWN and keeps the row | Spec referenced "scope" without a field | Default, not objected to |
| TD-07 | 15 Dec 2026 | Clinic admins and assistants never see clinical records; vets see their own clinic's records for linked pets and other clinics' records only with current consent | Least privilege (OWASP) | Default, not objected to |
| TD-08 | 15 Dec 2026 | Platform admin creates a clinic with its first clinic admin; clinic admins add staff with a temporary password | Simple onboarding without email invitations | Default, not objected to |
| TD-09 | 15 Dec 2026 | Email through the Resend HTTP API when configured; otherwise logged | No provider chosen yet | Default (provider still DEC-008 Pending) |
| TD-10 | 15 Dec 2026 | Route finding over a prepared offline OpenStreetMap road graph (`data/road-graph.json`, 4,333 nodes), Dijkstra with a binary heap, start/end snapped to the nearest road within 1.5 km | Deterministic, testable, no paid routing service | Default |
| TD-11 | 15 Dec 2026 | AI behind a provider-neutral interface, off unless configured; 20 requests per user per hour; summary prompt contains no owner or pet identity; nothing AI-generated is saved | Safety and data minimisation (AI implementation guide) | Default (provider still DEC-007 Pending) |
| TD-12 | 15 Dec 2026 | Vaccination reminders via a protected endpoint (`/api/cron/vaccination-reminders`, Bearer secret); each dose reminded once | Works with any scheduler | Default |
| TD-13 | 16 Dec 2026 | Inactive accounts are refused at session creation (after password check) | Fix for BUG-001 | Implemented after review |
| TD-14 | 16 Dec 2026 | Project records committed to the repository in a neutral voice | Keep records with the code; academic integrity | Student/team |

"Default, not objected to" means the decision was made during the build to unblock work and has not been formally approved. These are listed for confirmation in `03-my-responsibilities/MY_TASKS.md`.

## Open decisions

| ID | Question | Options | Needed by |
|---|---|---|---|
| OD-01 | Commit authorship: commits are currently made from the collaborator account `nandun-de-silva`. Should future commits come from the student's own account? | Student account / keep as is | Before further development |
| OD-02 | AI provider (DEC-007) | Keep current adapter / other provider / leave AI off | Before any live AI testing |
| OD-03 | Email provider (DEC-008) | Resend / other / in-app only | Before deployment |
| OD-04 | Hosting and database hosting (DEC-009, DEC-010) | Vercel + Neon / alternatives | Before deployment |
| OD-05 | AI assistant without retrieval (RAG) — accept as a limitation or implement | Accept / implement / drop assistant | Discuss with supervisor |
| OD-06 | Consultation edits overwrite the record (ISSUE-03) | Keep with audit entry / add version history | Before final submission |
| OD-07 | Confirm the "default" decisions TD-04 to TD-12 | Confirm / change | Before the interim report |
| OD-08 | Should a `develop` integration branch be created (Git workflow document) | Create / keep `main` + short-lived branches | When convenient |
