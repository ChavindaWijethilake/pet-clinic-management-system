# Handover snapshot

For an independent reviewer who has not seen the project before. Read this file first, then `CURRENT_PROJECT_STATUS.md`. Snapshot date: **16 December 2026**.

## 1. Project identity and academic context

- **Title:** Design and Development of a Multi-Clinic Veterinary Management and Pet Healthcare Platform with Intelligent Services for Sri Lanka ("Pet Clinic Management System").
- **Student:** Chavinda Wijethilake (K2703409), BSc (Hons) Computing Science in Software Engineering (Top-Up), Kingston University. Individual Build project.
- **Supervisor:** Ms. Maleesha Pamodini Ekanayake (spelling to confirm).
- **Deadlines:** interim report 22 Jan 2027; final submission 19 Mar 2027.
- **Repository:** https://github.com/ChavindaWijethilake/pet-clinic-management-system

## 2. Agreed scope and stack

Multi-clinic web platform for pet owners, vets, clinic admins, assistants and a platform admin: pet profiles, appointments, consultations, vaccinations, consent-based cross-clinic sharing, reminders, audit log, clinic map with shortest road-distance routes (Kandy/Katugastota), dog-registration preparation support, optional AI information support with human review. Out of scope: payments, government integration, SMS. Details: `01-project-baseline/AGREED_SCOPE.md`.

Stack: Next.js 16 (App Router, Server Actions), React 19, TypeScript, Tailwind CSS 4, PostgreSQL with Prisma 7 (pinned), Better Auth, Zod, Leaflet + OpenStreetMap, own Dijkstra implementation, Vitest, Playwright. Details: `01-project-baseline/TECHNOLOGY_STACK.md`.

## 3. Architecture

One Next.js application. Pages and Server Actions per role area under `src/app`. All database access goes through a server-only data access layer (`src/server/dal/`) that checks identity, role, clinic membership, pet ownership and consent on every read and write; `src/proxy.ts` only redirects signed-out visitors. Unauthorised reads return "not found". Audit log and consent rows cannot be changed or deleted (database-level). Double booking is prevented in the database. The route finder runs Dijkstra over a prepared road graph (`data/road-graph.json`). AI runs server-side only, behind a provider-neutral interface, and is off unless configured.

## 4. Implemented and verified

Every functional area of the proposal (FR-01..18) is implemented. Verified by automated tests in the local environment on 16 Dec 2026: **112/112 Vitest** (unit + integration against a real PostgreSQL test schema) and **14/14 Playwright**; lint, type check and build clean. 67 of 73 acceptance tests and all 10 security tests are automated. Status per requirement: `02-development-history/IMPLEMENTATION_PROGRESS.md`.

**Not verified:** live AI behaviour, real email delivery, usability, cross-browser/device behaviour, performance, any deployed environment.

## 5. Database and environment

- 16 Prisma models, 13 enums, one migration (`20261215174640_init`). Demo seed with fictional clinics, users and pets (`npm run db:seed`).
- Local development uses the PostgreSQL server bundled with Prisma 7 (`npm run db:dev`) on the collaborator's machine; integration tests use schema `pc_test`. **The student's own computer has no database configured yet**; setup instructions are in `03-my-responsibilities/MANUAL_ACTIONS_REQUIRED.md`, section A.
- Not deployed. No AI, email or hosting provider chosen yet.

## 6. Git state

- `main` at `ba8ad5f` (fix: only report inactive accounts after the password is verified). Earlier: `8390ff5` (tests), `5c81fef` (initial build), `de9d0cb` (GitHub initial commit).
- Branch `docs/project-records` adds these records.
- All commits so far are authored by the collaborator account `nandun-de-silva` (open decision OD-01).

## 7. Latest changes

16 Dec 2026: tests mapped to the acceptance criteria; login defect BUG-001 found and fixed; project records created. See `02-development-history/DEVELOPMENT_LOG.md`.

## 8. Outstanding technical problems

A codebase audit (16 Dec 2026) found 13 issues: 2 High, 4 Medium, 7 Low (`CODEBASE_REVIEW.md`, `SECURITY_REVIEW.md`). High: the README setup order makes `npm install` fail on a fresh clone; integration tests crash instead of skipping without a test database. None lets a user see another user's or clinic's records. Database readiness for the student's computer: **almost ready** (`DATABASE_READINESS_REVIEW.md`). Per-feature status: `FEATURE_IMPLEMENTATION_MATRIX.md`.

See also `02-development-history/BUGS_AND_ISSUES.md`. Main ones: AI assistant lacks retrieval (proposal deviation); consultation edits overwrite text; AI and email never tested live; IP-based rate limiting needs configuration when deployed; two specification documents are truncated.

## 9. Decisions needing approval

OD-01 commit authorship; OD-02 AI provider; OD-03 email provider; OD-04 hosting; OD-05 RAG; OD-06 consultation history; OD-07 confirm build-time defaults TD-04..TD-12; OD-08 `develop` branch. Details: `02-development-history/TECHNICAL_DECISIONS.md`.

## 10. Student's outstanding tasks

Most urgent: supply the audit report (T-01); decide commit authorship (T-02); write up case-study visit evidence (T-05). Then cover-page answers, spellings, supervisor discussion, running the app, screenshots, diagrams. Full list: `03-my-responsibilities/MY_TASKS.md`.

## 11. Next development priorities

Report diagrams from the code; filling report chapters 2–5 with verified facts; dashboard tests; consultation version history (if approved); live AI/email tests once providers exist; deployment. See `03-my-responsibilities/NEXT_STEPS.md`.

## 12. Academic report progress

Draft in `04-academic-report/REPORT_DRAFT.md`, following the KU template exactly. Chapter 1 drafted from the approved proposal; chapters 2–5 have verified facts and placeholders; chapter 6 not started. 23 references carried over from the proposal, converted to Harvard, **none re-verified yet**. No sources yet for competing systems.

## 13. Evidence still required

No screenshots collected (E-01..E-24). No diagrams. No case-study visit notes, supervisor feedback records or usability results. See `04-academic-report/EVIDENCE_REGISTER.md`.

## 14. Documents to supply for a fuller review

1. The technical audit report (expected file name `Pasted markdown(2).md`; not available on the development machine; never reviewed).
2. Complete versions of `# DATABASE DESIGN.txt` and `# SYSTEM WORKFLOWS.txt`.
3. The proposal's Gantt chart (Figure 3) as an image.
4. The student's case-study visit notes.
5. KU referencing guidance and any final report template.
6. The project proposal .docx and the specification `.txt` files, which are kept outside the repository.
