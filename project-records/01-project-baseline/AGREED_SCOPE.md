# Agreed scope

Source: the approved project proposal (20 Nov 2026), Appendix A and §5.1, together with the specification documents. The aim and objectives are quoted in `04-academic-report/REPORT_DRAFT.md` §1.4.

## In scope

| Area | Proposal reference | Priority |
|---|---|---|
| Accounts, login and role-based access (owner, vet, clinic admin, assistant, platform admin) | FR-01, FR-02, NFR-01 | Core |
| Multi-clinic registration and clinic management | FR-03, FR-04 | Core |
| Pet profiles, several per owner | FR-05 | Core |
| Clinic search and clinic profiles | FR-06 | Core |
| Appointment request, reschedule, cancel; clinic schedule management | FR-07, FR-08, FR-09 | Core |
| Consultation and healthcare records | FR-10, FR-11 | Core |
| Consent-based cross-clinic record sharing | FR-12, NFR-02 | Core |
| Vaccination records and reminders | FR-13, FR-14 | Core |
| Audit logging and basic dashboards | FR-18, NFR-08 | Core |
| Clinic map and shortest road-distance route (Leaflet, OpenStreetMap, Dijkstra) | FR-15 | Additional |
| Dog-registration **preparation** support | FR-16 | Additional |
| AI-assisted general pet-care information and record summaries, with human review | FR-17 | Additional (optional) |
| Email notifications | Proposal §5.1 item 11 | Additional |

## Wording that must be kept

- The route finder gives the **shortest road distance**. It never claims to be the fastest route or to use live traffic.
- Dog registration is **preparation support only**. No certificates, no registration numbers, no government connection. The Elimination of Rabies and Registration of Dogs Bill, No. 81 of 2026 is a **Bill**, not an Act.
- AI output is information support. It does not diagnose or prescribe, it is labelled as AI-generated, and summaries must be reviewed by a vet.
- The case-study and reference clinics are **not** project partners. All demonstration clinics, people and records are fictional.

## Out of scope (needs approval to add)

Payments, government system integration, SMS, integration with existing clinic software, live traffic or travel-time routing, nationwide coverage, mobile apps, and the use of real patient or owner data.

## Changes against the proposal

| Item | Proposal | Current state | Status |
|---|---|---|---|
| AI pet-care assistant | "RAG will be considered" with selected reliable sources (proposal §1.3.3) | Assistant uses a safety system prompt; **no retrieval** of reference sources | Deviation. Needs supervisor discussion; record as a limitation or plan RAG. |
| Email notifications | Email for appointment updates and reminders | In-app notifications always; email only when an email provider key is configured. No provider chosen yet. | Partially implemented |
| Deployment | Vercel and Neon considered | Not deployed | Planned |
