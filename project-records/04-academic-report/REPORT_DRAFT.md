# Interim report — working draft

Structure and numbering follow the KU Interim Report Template (Updated 2026). Guidance text from the template is summarised in *italics* under each heading so it is not lost. Draft text that is based on the approved proposal says so; it has been corrected for spelling and converted to Harvard citations.

**Draft status (16 Dec 2026):** Chapter 1 drafted from the proposal; chapters 2–5 outlined with verified facts; chapter 6 not started. See `INTERIM_REPORT_PROGRESS.md`.

---

## Cover page

| Field | Value |
|---|---|
| Faculty | Faculty of Science, Engineering and Computing |
| School | School of Computer Science & Mathematics |
| Degree | BSc (Hons) Computing Science in Software Engineering (Top-Up) |
| Document | Project Interim Report |
| Name | Rantun Mudiyansele Chavinda Bandara Wijethilake `[TO COMPLETE: confirm]` |
| ID Number | K2703409 |
| Project Title | Design and Development of a Multi-Clinic Veterinary Management and Pet Healthcare Platform with Intelligent Services for Sri Lanka |
| Project Type | Build |
| Date | `[TO COMPLETE: submission date]` |
| Supervisor | Ms. Maleesha Pamodini Ekanayake `[VERIFY spelling, task T-04]` |
| Did you discuss and agree the viability of your project idea with your supervisor? | `[TO COMPLETE: Yes/No, task T-03]` |
| Did you submit a draft of your proposal to your supervisor? | `[TO COMPLETE]` |
| Did you receive feedback from your supervisor on any submitted draft? | `[TO COMPLETE]` |

---

## Abstract

*About one page: problem, approach (users, input, output, process), analysis and design, implementation, evaluation and conclusion. No citations, abbreviations or future work.*

`[TO COMPLETE — write last.]` Points the abstract must reflect accurately at the interim date:

- The problem: pet healthcare information is spread across separate clinics, and owners must keep track of it themselves.
- The approach: a web platform with one owner account, several participating clinics, and owner-controlled sharing of records between clinics.
- Users: pet owners, veterinarians, clinic administrators, clinic assistants, platform administrator.
- Progress: core platform implemented and verified by automated tests; supporting services implemented; artificial intelligence features implemented but not yet evaluated with a live service; no user evaluation yet.

---

## Contents

*Generated in Word from the headings. Must include 1.8 Methodology and 1.9 Work Plan.*

## List of Figures/Tables

*Captions with page numbers.* Generated from `FIGURES_AND_TABLES_REGISTER.md`.

## Glossary of Terms

Carried over from the proposal and extended:

| Term | Description |
|---|---|
| AI | Artificial Intelligence: technology that enables computer systems to perform tasks that normally require human intelligence. |
| API | Application Programming Interface: a defined way for software components to communicate. |
| Audit log | A record of who performed which action, and when, kept for accountability. |
| Consent | In this system, an owner's permission for a named clinic to view records written at other clinics. |
| Dijkstra's algorithm | An algorithm that finds the shortest path between nodes in a weighted graph. |
| EHR | Electronic Health Record. |
| LLM | Large Language Model. |
| Multi-clinic system | A platform that supports several independent clinics within one system. |
| OpenStreetMap | An open geographic database maintained by contributors. |
| ORM | Object-Relational Mapping: mapping between program objects and database tables. |
| PostgreSQL | An open-source relational database management system. |
| Prisma ORM | A database toolkit for accessing a database from application code. |
| RAG | Retrieval-Augmented Generation: retrieving relevant sources to support AI-generated responses. |
| RBAC | Role-Based Access Control. |
| Server Action | A Next.js function that runs on the server and is called from a form. |
| Synthetic data | Artificially created data used instead of real personal information. |

---

# 1. Introduction & Literature Review

## 1.1 Introduction

*Very brief introduction.*

Draft (based on proposal §1.1):

Pets often receive care from more than one veterinary clinic during their lives. An owner may visit one clinic for a routine vaccination and another for a consultation or treatment. When each clinic keeps its own records, the owner may need to repeat the pet's history or carry documents between visits, and it becomes harder to keep a complete picture of the animal's healthcare.

This project designs and develops the Pet Clinic Management System, a web-based multi-clinic veterinary management and pet healthcare platform for Sri Lanka, initially focused on Kandy and Katugastota. Pet owners use one account to register their pets, find participating clinics and request appointments. Clinics manage their own schedules, staff and clinical records. Healthcare records can be shared between clinics only with the owner's consent. Supporting services include vaccination reminders, a clinic map with shortest road-distance routes, dog-registration preparation support, and artificial intelligence (AI) assistance that supports, but does not replace, veterinary professionals.

## 1.2 Background and Motivation

*Background, motivation, achievements and issues in the area, key research, technologies, with emphasis on the selected technology. Citations required.*

Draft (based on proposal §1.2; citations converted to Harvard):

Veterinary services in Sri Lanka are provided by private animal hospitals, clinics and university facilities. The Veterinary Teaching Hospital of the University of Peradeniya, for example, describes clinical services supported by diagnostic and treatment facilities (University of Peradeniya, n.d.), and private providers in Kandy publish information about their services and appointment arrangements (Best Care VetZone Animal Hospital, n.d.; Royalpets Animal Hospital, n.d.). Owners may need to contact each provider separately.

The project does not assume that clinics lack digital systems. It investigates how a shared platform could support the organisation and controlled sharing of pet healthcare information among participating providers. A central pet profile could help owners keep vaccination, consultation and treatment information together, but healthcare information should not automatically be visible to every clinic: access must depend on the owner's permission and each clinic's responsibilities.

Vaccination and responsible dog ownership add relevance. The Ministry of Health's Annual Health Bulletin 2024 reports that 1,281,990 dogs were vaccinated against rabies in 2024 (Ministry of Health, Sri Lanka, 2026) `[VERIFY figure and page number]`. The Elimination of Rabies and Registration of Dogs Bill, No. 81 of 2026 includes provisions on the vaccination and annual registration of dogs, but it is a Bill in the parliamentary process and must not be treated as enacted law (Parliament of Sri Lanka, 2026).

`[TO COMPLETE]` The student's own motivating observations (difficulty finding reliable clinic information, unclear opening hours and locations, paper records) must be described as personal observations, not as findings. Only include the case-study visit if notes exist (task T-05).

`[TO COMPLETE]` Brief discussion of technology developments (practice management systems, digital records, appointment platforms, geographic information systems, AI information support), each with a source. Candidate sources are in §1.7.

## 1.3 Problem in brief

*Describe the selected problem.*

Draft (based on proposal §1.4):

Pet owners may receive veterinary services from several clinics during their pets' lives. When consultation, vaccination and treatment information is held separately by each provider, owners find it difficult to keep a complete and organised overview of their pet's healthcare history. Clinics, in turn, need facilities to manage their own appointments, pets and records. In a multi-clinic setting, sharing information introduces requirements for privacy, permissions and separation of each clinic's data; a system with unrestricted access to all records would be unsuitable.

The problem addressed is therefore to provide a shared platform through which owners manage their pets' information and interact with several participating clinics, while access to healthcare records remains under appropriate control. The project does not claim that every clinic in Sri Lanka faces the same difficulties; it develops and evaluates a prototype that demonstrates the approach.

## 1.4 Aim & Objectives

### 1.4.1 Aim

Approved aim (proposal §2.1, lightly corrected):

> The aim of this project is to design, develop and evaluate a web-based multi-clinic veterinary management and pet healthcare platform for Sri Lanka, the Pet Clinic Management System, which provides pet owners with a central account to manage their pets' profiles and healthcare information while allowing participating veterinary clinics to manage appointments and authorised records.

`[TO COMPLETE]` The template recommends one sentence. The proposal's aim has a second sentence on supporting services; confirm with the supervisor whether to keep it.

### 1.4.2 Objectives

Approved objectives (proposal §2.2). *The template requires SMART objectives.* `[TO COMPLETE]` Each needs a measurable criterion and a date; suggested criteria and milestone dates (from proposal Table 4.1) are added for the student to confirm.

| # | Objective (proposal) | Suggested measure | By |
|---|---|---|---|
| O1 | Analyse the requirements using Animal Clinic & Surgery, Katugastota as the primary case study and public information about other providers | Documented FR/NFR list | M2, 4 Dec 2026 |
| O2 | Design the architecture and database to support multiple clinics, owners, staff, pets, appointments and healthcare records with clinic separation | Architecture and ER diagrams; schema migrated | M3, 17 Dec 2026 |
| O3 | Develop user account and clinic management functions with role-based access | TC-01..17 pass | M4, 19 Jan 2027 |
| O4 | Implement pet, appointment, consultation and healthcare record management | TC-18..42 pass | M5, 13 Feb 2027 |
| O5 | Develop vaccination tracking, reminders and consent-based sharing | TC-43..55 pass | M5, 13 Feb 2027 |
| O6 | Explore the clinic finder with road-distance routes, dog-registration preparation and AI features, prioritised by feasibility | TC-59..73 pass; limitations documented | M6, 7 Mar 2027 |
| O7 | Apply security and privacy measures: authentication, RBAC, permission checks, validation, audit logging | SEC-01..10 pass | M6, 7 Mar 2027 |
| O8 | Test and evaluate the prototype for function, usability, data handling and security using synthetic data | Test report; usability results | M6, 7 Mar 2027 |

## 1.5 Scope

*Justify and state the scope. Use techniques such as SWOT and PEST.*

Draft points (from `01-project-baseline/AGREED_SCOPE.md`):

- In scope: multi-clinic platform for pet owners, veterinarians, clinic administrators, clinic assistants and a platform administrator; pet profiles; appointments; consultations and vaccinations; consent-based record sharing; reminders and notifications; audit logging and basic dashboards; clinic map and shortest road-distance routes for Kandy and Katugastota; dog-registration preparation; optional AI information support with human review.
- Out of scope: payments, government system integration, SMS, integration with existing clinic software, live-traffic routing, nationwide coverage, real patient data.

`[TO COMPLETE]` SWOT and PEST analysis (template requirement). Must be the student's own analysis.

## 1.6 Deliverables

Draft:

- A working web application prototype with demonstration data.
- Source code in a Git repository, with automated unit, integration and end-to-end tests.
- Technical documentation: setup instructions (README), architecture and database description.
- A user guide for the main roles. `[TO COMPLETE: confirm whether a user manual is a deliverable]`
- The interim and final reports.

## 1.7 Literature Review

*Appraise competing or similar systems, technologies and methods; identify strengths and limitations; show how the review informed the build. Harvard citations.*

Draft outline (based on proposal §1.3; each part needs expansion and critical comparison):

**Digital records in veterinary practice.** Jones-Diette et al. (2016) describe a method for extracting electronic patient record data from veterinary practice management software, illustrating the value and the difficulty of using data held in different systems. This informed the decision to keep records in the platform's own database rather than claim integration with existing clinic software.

**AI and clinical text summarisation.** Van Veen et al. (2024) report that adapted large language models can perform comparably to medical experts in clinical text summarisation, while Williams et al. (2025) highlight omissions and inaccuracies in drafted emergency department summaries. Both concern human healthcare and are not direct evidence for veterinary records. Chang and Chu (2026) review AI for clinical data extraction from veterinary electronic health records `[VERIFY: confirm this paper's details]`. These sources informed treating AI summaries as drafts that a vet must review, with the original records always shown alongside.

**Retrieval-augmented generation.** Amugongo et al. (2025) review RAG in healthcare and note that response quality depends on the retrieved sources. The proposal considered RAG for the pet-care assistant; the current implementation uses a safety-constrained prompt without retrieval, which is discussed as a limitation `[TO COMPLETE after supervisor discussion, OD-05]`.

**Digital maps and routing.** Leaflet (n.d.) displays interactive maps but does not calculate routes. OpenStreetMap data (OpenStreetMap contributors, n.d.) can be converted into a weighted road graph, over which Dijkstra's (1959) algorithm finds the shortest path. Boeing (2025) provides context for modelling urban street networks from OpenStreetMap. This informed computing the shortest road distance over a prepared graph and stating clearly that it does not consider traffic or travel time.

**Access control and security.** The OWASP Authorization Cheat Sheet (OWASP Foundation, n.d.) recommends least privilege, deny by default and authorisation on every request, which informed checking identity, role, clinic membership, ownership and consent on the server for every read and write.

`[TO COMPLETE]` **Competing or similar systems.** The template requires an appraisal of comparable systems (for example, veterinary practice management products and online booking services). No sources for this have been collected yet; the student must find and verify them.

## 1.8 Methodology

*Explain the development approach.*

Draft (based on proposal §4.1): an iterative Agile approach, developing in stages of related functions (requirements; design; core accounts, clinics and pets; appointments and records; supporting services; testing; documentation), with testing throughout rather than at the end. Core functions were prioritised over the supporting services.

`[TO COMPLETE]` Describe how this was actually applied (iterations, how progress was reviewed). Do not describe sprint ceremonies or user feedback loops that did not take place.

## 1.9 Work plan

*Gantt chart showing the timeline.*

`[FIGURE 1.1 — Gantt chart; source: proposal Figure 3, task T-09]` and `[TABLE 1.1 — Milestones, from proposal Table 4.1]`:

| Milestone | Target date | Deliverable |
|---|---|---|
| M1 | 20 Nov 2026 | Project proposal |
| M2 | 4 Dec 2026 | Requirements analysis |
| M3 | 17 Dec 2026 | Architecture, database and interface design |
| M4 | 19 Jan 2027 | Core application structure |
| M5 | 13 Feb 2027 | Main clinic, pet and appointment functions |
| M6 | 7 Mar 2027 | Main testing, evaluation and improvements |
| M7 | 12 Mar 2027 | Final documentation and demonstration preparation |
| M8 | 19 Mar 2027 | Final submission |

`[TO COMPLETE]` Progress against the plan (see `01-project-baseline/PROJECT_OVERVIEW.md`, "Key dates").

---

# 2. Analysis

*Problem definition; use cases and user stories; requirements engineering (interviews, observation, document inspection); current system description and its problems; functional and non-functional requirements.*

- **Fact-finding.** `[TO COMPLETE — depends on task T-05.]` Only describe the case-study visit and any discussion if notes exist. Document inspection of the reference clinics' public websites can be described (University of Peradeniya, n.d.; Best Care VetZone Animal Hospital, n.d.; Royalpets Animal Hospital, n.d.).
- **Current system description and problems.** `[TO COMPLETE]` Must be based on fact-finding evidence, not assumed.
- **Actors.** Pet owner, veterinarian, clinic administrator, clinic assistant, platform administrator, visitor (not signed in), scheduler (reminder job).
- **Use cases.** `[FIGURE 2.1 — Use-case diagram]`.
- **Functional requirements.** `[TABLE 2.1]` FR-01 to FR-18 from the proposal (Appendix A.1).
- **Non-functional requirements.** `[TABLE 2.2]` NFR-01 to NFR-08 from the proposal (Appendix A.2).

---

# 3. Design

## 3.1 Design Overview

*System architecture and components.*

Facts for the draft (verified from the code at `ba8ad5f`):

- A single Next.js 16 application (App Router) written in TypeScript. Pages are rendered on the server; forms submit to Server Actions; Route Handlers are used only where an HTTP endpoint is needed (authentication, available slots, route calculation, reminder job).
- A server-only data access layer (`src/server/dal/`) performs every database read and write after checking identity, role, clinic membership, pet ownership and consent. Pages never query the database directly.
- PostgreSQL accessed through Prisma ORM 7. Authentication by Better Auth with sessions stored in the database.
- The route finder runs Dijkstra's algorithm on the server over a road graph prepared offline from OpenStreetMap; the map is drawn in the browser with Leaflet.
- AI features call an external language-model service from the server only, through a provider-neutral interface; the API key never reaches the browser.

`[FIGURE 3.1 — System architecture diagram]`.

## 3.2 Design Techniques

*Process models (DFD, flowcharts, activity diagrams), sequence diagrams, wireframes, ER diagram with table descriptions, class diagram.*

- `[FIGURE 3.2 — ER diagram]` 16 models: User, Session, Account, Verification, Clinic, ClinicService, ClinicOpeningHours, ClinicStaff, Pet, Appointment, AppointmentStatusHistory, Consultation, Vaccination, RecordSharingConsent, Notification, AuditLog; 13 enumerations. `[TABLE 3.1 — table descriptions]`.
- `[FIGURE 3.3 — Sequence diagram: booking an appointment]`.
- `[FIGURE 3.4 — Sequence diagram: viewing another clinic's records under consent]`.
- `[FIGURE 3.5 — Activity diagram: appointment status lifecycle]`.
- `[FIGURE 3.6 — Wireframes]` `[TO COMPLETE: only if wireframes were actually drawn before the UI; otherwise present screenshots in chapter 4 instead and do not label them wireframes.]`

---

# 4. Product Implementation

*Libraries, frameworks, interfaces, coding principles, code snippets with explanation, coding issues, code structure, modularity.*

Facts for the draft:

- **Code structure.** `src/app` (pages and Server Actions per role area: public, auth, owner, clinic, admin, account, api); `src/server` (server-only: data access layer, permissions, authentication, audit, notifications, reminders, routing, AI); `src/lib` (shared validation schemas, scheduling, Dijkstra); `src/components`; `prisma/` (schema, migration, seed).
- **Important tasks to explain with short code snippets** `[TO COMPLETE: choose and explain]`:
  - Permission checks (`src/server/permissions.ts`) and their use in the data access layer.
  - Double-booking prevention enforced in the database as well as in code.
  - Consent check for cross-clinic records.
  - Dijkstra with a binary heap (`src/lib/routing/dijkstra.ts`).
  - Refusing inactive accounts at session creation (`src/server/auth.ts`).
  - AI data minimisation: the summary prompt contains no owner or pet identity (`src/server/ai/prompts.ts`).
- **Coding issues encountered** (real, documented in project records): a loading screen caused "not found" pages to return HTTP 200; React form reset cleared drop-down selections after server validation errors; empty number fields were read as zero; a login defect revealed suspended accounts (BUG-001). `[TO COMPLETE: explain each and its fix]`

`[FIGURES 4.x — screenshots E-01 to E-22, once collected]`.

---

# 5. Validation

*Test strategy, framework, evaluation, usability, performance, black/white-box, test cases and results, client feedback.*

Facts for the draft (16 Dec 2026, local environment):

- **Strategy.** Unit tests for pure logic (permissions, scheduling, validation, Dijkstra, checklists); integration tests that call the data access layer against a real PostgreSQL test schema (only external services such as email and the AI provider are replaced); end-to-end browser tests with Playwright. Tests are named after the acceptance test IDs (TC-01..73, SEC-01..10).
- **Results.** 112 of 112 Vitest tests and 14 of 14 Playwright tests passed; lint, type checking and production build were clean. `[TABLE 5.1 — test cases and results, from 05-testing-and-evidence/TEST_RESULTS.md]`.
- **Defects.** One Low-severity defect found by testing and fixed (BUG-001).
- **Not yet performed.** Usability testing, cross-browser and device testing, performance testing, live AI evaluation, real email delivery, deployed-environment testing. Client feedback: none collected; do not claim any.

---

# 6. Critical Review & Conclusion

## 6.1 Closing executive summary

`[TO COMPLETE near submission]` Points to consider: implementation ran ahead of schedule while design documentation fell behind; scope deviations (RAG, email provider); the decision to test against a real database rather than mocks; open issues in `02-development-history/BUGS_AND_ISSUES.md`.

## 6.2 Conclusion

`[TO COMPLETE near submission]` Review each objective O1–O8 against evidence; strengths; limitations (`05-testing-and-evidence/KNOWN_LIMITATIONS.md`); future work.

---

# References

See `REFERENCES.md` (Harvard). Only sources cited in the text appear here.

# Bibliography

`[TO COMPLETE]` Sources consulted but not cited.

# Appendices

- Appendix A — Functional and non-functional requirements (full tables).
- Appendix B — Case study and reference organisations (proposal Appendix B, public information only).
- Appendix C — Test case list and results.
- Appendix D — AI-use acknowledgement `[TO COMPLETE: confirm KU requirement and format with the supervisor; must describe truthfully how AI tools were used in development and writing]`.
