# Figures and tables register

Nothing in this register has been produced yet, unless marked. Diagrams go in `project-records/04-academic-report/figures/` (create when the first one is added). Screenshots go in `project-records/05-testing-and-evidence/screenshots/` and are listed in `SCREENSHOT_REGISTER.md`.

## Figures

| No. | Caption | What it must show | How to produce | Report section | Status |
|---|---|---|---|---|---|
| 1.1 | Project Gantt chart | Phases and milestones M1–M8 | Proposal Figure 3 (T-09), updated with actual progress | 1.9 | Needed from student |
| 2.1 | Use-case diagram | Actors (owner, vet, clinic admin, assistant, platform admin, visitor, scheduler) and their main use cases | Draw from FR-01..18 (draw.io or similar) | 2 | Not started |
| 3.1 | System architecture | Browser → Next.js (pages, Server Actions, Route Handlers) → data access layer → Prisma → PostgreSQL; external OpenStreetMap tiles, AI service, email service | Draw from `src/` structure | 3.1 | Not started |
| 3.2 | Entity-relationship diagram | 16 models and their relationships | Draw from `prisma/schema.prisma` | 3.2 | Not started |
| 3.3 | Sequence diagram: booking an appointment | Owner → booking form → Server Action → DAL checks → slot reservation (database constraint) → notification | From `src/server/dal/appointments.ts` | 3.2 | Not started |
| 3.4 | Sequence diagram: viewing shared records | Vet → patient page → DAL → permission and consent check → audit entry → records | From `src/server/dal/health-records.ts`, `permissions.ts` | 3.2 | Not started |
| 3.5 | Activity / state diagram: appointment lifecycle | PENDING, CONFIRMED, COMPLETED, CANCELLED, NO_SHOW and allowed transitions | From `canTransition` in `src/server/permissions.ts` | 3.2 | Not started |
| 3.6 | Wireframes | Only if drawn before the UI was built | Student | 3.2 | Unknown — do not fabricate |
| 3.7 | Route-finding process | OSM extract → graph build → snap to nearest node → Dijkstra → route | From `scripts/build-road-graph.ts`, `src/lib/routing/` | 3.2 / 4 | Not started |
| 4.x | Application screenshots | See `SCREENSHOT_REGISTER.md` (E-01..E-24) | Student (T-11) | 4 | Not started |
| 5.x | Test run screenshots | E-20, E-21 | Student | 5 | Not started |

## Tables

| No. | Caption | Source | Report section | Status |
|---|---|---|---|---|
| 1.1 | Project milestones | Proposal Table 4.1 | 1.9 | In draft |
| 1.2 | Project risks and mitigation | Proposal Table 2 | 1.8 or appendix | Available in proposal |
| 1.3 | SMART objectives | Draft §1.4.2 | 1.4.2 | In draft (needs student confirmation) |
| 2.1 | Functional requirements | Proposal Table 3 | 2 | Available in proposal |
| 2.2 | Non-functional requirements | Proposal Table 4 | 2 | Available in proposal |
| 2.3 | Role permission matrix | `USER_ROLES_AND_PERMISSIONS.txt` and `src/server/permissions.ts` | 2 or 3 | Not started |
| 3.1 | Database table descriptions | `prisma/schema.prisma` | 3.2 | Not started |
| 3.2 | Technology choices and justification | `01-project-baseline/TECHNOLOGY_STACK.md` | 3.1 or 4 | Not started |
| 5.1 | Test cases and results | `05-testing-and-evidence/TEST_RESULTS.md` | 5 | Data available |
| 5.2 | Defects found and fixed | `02-development-history/BUGS_AND_ISSUES.md` | 5 | Data available |
