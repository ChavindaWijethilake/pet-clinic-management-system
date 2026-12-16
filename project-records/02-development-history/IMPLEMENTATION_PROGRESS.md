# Implementation progress

Status as of 16 December 2026, `main` at `ba8ad5f`. Detailed per-feature view: `FEATURE_IMPLEMENTATION_MATRIX.md`. Status words are defined in `project-records/README.md`. "Verified" means an automated test run recorded in `TESTING_HISTORY.md` passed, in the local development environment. Nothing is deployed, and no usability testing has taken place.

## By functional requirement (proposal Appendix A)

| FR | Requirement | Status | Evidence / notes |
|---|---|---|---|
| FR-01 | Register and log in | **Verified** | TC-01..07 (E2E and integration). Suspended accounts refused (BUG-001 fix). No password reset (AUD-04). |
| FR-02 | Role-based access | **Verified** | TC-08..12, SEC-01..05, SEC-07, SEC-10 |
| FR-03 | Clinic registration and management | **Verified** | TC-13..17 |
| FR-04 | Staff accounts and permissions | **Verified** | Staff tests in `pets-clinics-admin.test.ts`. Staff are added with a temporary password; there is no email invitation. |
| FR-05 | Multiple pets per owner | **Verified** | TC-18..23 |
| FR-06 | Search and view clinics | **Verified** | TC-24..28 |
| FR-07 | Request appointments | **Verified** | TC-29..31, including two simultaneous requests for one slot |
| FR-08 | Reschedule and cancel | **Verified** | TC-33, TC-34, 2-hour owner cut-off |
| FR-09 | Clinic schedule management | **Verified** | TC-35, TC-36 |
| FR-10 | Consultation records | **Verified** | TC-37..42. Edits overwrite the record; earlier versions are not kept (ISSUE-03). |
| FR-11 | Owners view health information | **Verified** | TC-44 |
| FR-12 | Consent-based cross-clinic sharing | **Verified** | TC-49..55, SEC-06 |
| FR-13 | Vaccination records | **Verified** | TC-43..48. Recorded vaccinations cannot be corrected afterwards. |
| FR-14 | Vaccination reminders and appointment updates | **Partially implemented** | In-app notifications verified (TC-46, TC-47, TC-56). Email delivery depends on an unchosen provider and has not been tested with a real provider. The reminder job needs an external scheduler once deployed. |
| FR-15 | Clinic map and shortest road-distance route | **Verified** | Dijkstra unit tests; map page E2E. Road coverage limited to lat 7.25–7.36, lon 80.58–80.66. |
| FR-16 | Dog-registration preparation | **Verified** | TC-70..73 |
| FR-17 | AI pet-care information and record summaries | **Partially implemented** | Safeguards verified with the AI service stubbed (TC-59..64). Never run against a live AI service. No retrieval of reference sources (deviation from proposal). |
| FR-18 | Dashboards and audit records | **Partially implemented** | Audit logging verified (immutability, access rules). Dashboards implemented but have no dedicated tests. |

## By non-functional requirement

| NFR | Status | Notes |
|---|---|---|
| NFR-01 Security | **Verified** (automated) | SEC-01..10 tests pass. No independent security review. |
| NFR-02 Privacy | **Verified** (automated) | Consent rules, AI data minimisation test (no owner or pet identity sent) |
| NFR-03 Usability | **Not tested** | No usability study yet |
| NFR-04 Responsiveness | **Implemented** | Responsive layouts exist; not systematically tested on devices |
| NFR-05 Data integrity | **Verified** | Database constraints for double booking, immutable audit and consent rows |
| NFR-06 Maintainability | **Implemented** | Layered structure; lint and strict type checking clean |
| NFR-07 Reliability | **Partially verified** | Error handling tested for AI and email failures (TC-57, TC-64) |
| NFR-08 Accountability | **Verified** | Audit log tests |

## Not started

- Deployment (Vercel / Neon or alternative).
- Usability testing with real users (needs ethics/permission check first).
- Cross-browser and device testing.
- Report diagrams (architecture, use case, ER, sequence, activity, wireframes).
