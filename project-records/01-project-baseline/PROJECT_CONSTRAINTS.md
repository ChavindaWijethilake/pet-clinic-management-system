# Project constraints

## Academic

- Individual Kingston University Build project. The student must be able to explain every part of the system at the viva.
- The interim report must follow the KU Interim Report Template (Updated 2026). The template is preserved, unchanged, in `04-academic-report/reference-material/`.
- Harvard referencing in British English. No invented sources, quotations, statistics, interviews, observations, usability results or client feedback.
- Any use of AI tools during development is declared truthfully in the report's AI-use acknowledgement (KU requirement to be confirmed by the student).
- Deadlines: interim report 22 January 2027; final submission 19 March 2027.

## Legal and ethical (proposal §6)

- Personal Data Protection Act, No. 9 of 2022, as amended by Act No. 22 of 2025. Some provisions commence on 1 January 2027 (Gazette Extraordinary No. 2498/16).
- Computer Crime Act, No. 24 of 2007.
- Elimination of Rabies and Registration of Dogs Bill, No. 81 of 2026, is a Bill and must not be described as law.
- Only synthetic data is used. Reference clinics are used through their public information only.
- OpenStreetMap data requires attribution under the Open Database Licence.

## Technical

- Fixed stack (see `TECHNOLOGY_STACK.md`); no new major technologies without approval.
- Free or low-cost services only, unless a paid service is necessary and approved (proposal §3.3).
- Every protected read and write is authorised on the server, in the data access layer.
- Healthcare history is never hard-deleted. Consents are withdrawn, not deleted. Audit entries cannot be changed or deleted.

## Resources

- One developer, one Windows laptop.
- No working local PostgreSQL installation: the PostgreSQL 18 folder on the development machine has no server binaries, and Docker is not installed. Development uses the database server bundled with Prisma 7.
- No real clinical data, and no access to the case-study clinic's systems.

## Repository

- `main` is kept stable. Work happens on `feature/*`, `fix/*` and `docs/*` branches.
- Commit messages follow `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`.
- `.env` files, credentials and local tool configuration are never committed.
