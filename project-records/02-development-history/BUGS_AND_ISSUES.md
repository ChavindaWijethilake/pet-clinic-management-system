# Bugs and issues

Severity follows `# TESTING AND ACCEPTANCE CRITERIA.txt`: Critical, High, Medium, Low.

## Defects

| ID | Found | Severity | Description | Status | Fix |
|---|---|---|---|---|---|
| BUG-001 | 16 Dec 2026 | Low | Login checked account status before the password, so "This account is not active" revealed that a suspended email existed to someone without its password | **Fixed and verified** | `ba8ad5f`: status enforced at session creation, after password verification; regression test in `tests/integration/auth-records-dogs.test.ts` |

## Open issues and risks

| ID | Type | Severity | Description | Suggested action |
|---|---|---|---|---|
| ISSUE-01 | Academic | High | All commits are authored by the collaborator account `nandun-de-silva`, not the student's account. An assessor may ask about this. | Student decides (OD-01); discuss openly with the supervisor if needed |
| ISSUE-02 | Scope | Medium | AI assistant does not use retrieval (RAG), which the proposal said would be considered | OD-05: discuss with supervisor; record as a limitation if not implemented |
| ISSUE-03 | Design | Medium | Editing a consultation overwrites it. The audit log records that it was edited, but not the previous text. | OD-06: consider keeping previous versions |
| ISSUE-04 | Verification | Medium | AI features have never been run against a live AI service; email has never been sent through a real provider | Student supplies keys privately when ready; then manual test |
| ISSUE-05 | Deployment | Medium | Sign-in rate limiting is per IP address. Behind a hosting proxy, the client IP header must be configured correctly or the limit may be bypassed or shared. | Check at deployment |
| ISSUE-06 | Design | Low | AI request limit is kept in server memory, so it resets on restart and is not shared between server instances | Acceptable for a prototype; note as a limitation |
| ISSUE-07 | Design | Low | A clinic administrator can add any existing staff account (by email) to their own clinic, including adding themselves as a vet | Confirm this is acceptable (clinic admins are trusted to manage staff) |
| ISSUE-08 | Documentation | Medium | `# DATABASE DESIGN.txt` is cut off mid §7.4, and `# SYSTEM WORKFLOWS.txt` is cut off at the end of §20 | Student supplies complete versions |
| ISSUE-09 | Documentation | Low | Spec documents refer to `*.md` names, but the files are `# NAME.txt`; document counts disagree (13, 22, 23) | Tidy when convenient |
| ISSUE-10 | Documentation | Low | SEC test IDs differ between `# SECURITY AND PRIVACY.txt` and `# TESTING AND ACCEPTANCE CRITERIA.txt`. The testing document's IDs are used. | Note in the report |
| ISSUE-11 | Documentation | Low | Spec conflicts resolved by default during the build: vaccination by "authorised staff" vs vets only (vets only used); seed data has a "Pending" consent although consent is owner-initiated; no staff in seed for CLINIC-003 but APPT-005 exists | Confirm via OD-07 |
| ISSUE-12 | Documentation | Low | Proposal typos to avoid copying: "Anima Clinic", "Jone-Diette", supervisor surname "Ekenayake" vs "Ekanayake", a garbled sentence in the abstract | Student confirms correct spellings |
| ISSUE-13 | Environment | Low | Local development database is the server bundled with Prisma 7, which holds one database only; integration tests use a separate schema (`pc_test`) | Document in the report's implementation chapter; acceptable |
| ISSUE-14 | Tooling | Low | Vitest prints a warning about the config file's module format (cosmetic; tests unaffected) | Optional tidy-up (same as AUD-13) |

## Codebase audit findings (16 Dec 2026)

Details, evidence and suggested fixes: `CODEBASE_REVIEW.md` and `SECURITY_REVIEW.md`.

| ID | Severity | Summary | Status |
|---|---|---|---|
| AUD-01 | High | README setup order makes `npm install` fail on a fresh clone (`prisma.config.ts` needs `DATABASE_URL`) | Open (reproduced) |
| AUD-02 | High | Integration test files crash instead of skipping when no test database is configured | Open (reproduced) |
| AUD-03 | Medium | Two pure functions live in database modules, so a unit test file needs a database | Open (reproduced) |
| AUD-04 | Medium | No password reset flow | Open |
| AUD-05 | Medium | One appointment per clinic per time slot, regardless of number of vets | Open (decision needed) |
| AUD-06 | Medium | Audit log IP taken from a client-controllable header | Open |
| AUD-07 | Low | Clinic-pet link ignores vaccinations; patient list and access rule differ | Open |
| AUD-08 | Low | Duplicate active consents possible under simultaneous requests | Open |
| AUD-09 | Low | Reminder marked sent before the notification is stored | Open |
| AUD-10 | Low | Clinic not notified when the owner cancels or reschedules | Open |
| AUD-11 | Low | Staff-typed cancellation reason is emailed to the owner | Open |
| AUD-12 | Low | No Node.js `engines` field | Open |
| AUD-13 | Low | Vitest config module-format warning | Open |
