# Project records

Permanent record of the Pet Clinic Management System project: what was agreed, what has been built, what has actually been verified, what the student still needs to do, and the academic report material.

**Last updated:** 16 December 2026 (branch `feature/ui-ux-redesign`).

## How to read these records

| Folder | Purpose | Start with |
|---|---|---|
| `01-project-baseline/` | The agreed project: overview, scope, technology, constraints | `PROJECT_OVERVIEW.md` |
| `02-development-history/` | What changed, when and why; progress; decisions; bugs; test runs | `IMPLEMENTATION_PROGRESS.md` |
| `03-my-responsibilities/` | Actions the student must perform personally | `MY_TASKS.md` |
| `04-academic-report/` | Working report draft (KU template structure), references, figures, evidence | `README.md` |
| `05-testing-and-evidence/` | Test cases, results, screenshots, known limitations | `TEST_RESULTS.md` |
| `06-handover/` | A self-contained snapshot for an independent reviewer | `HANDOVER.md` |
| `design-references/` | UI/UX research, design system, UI test evidence, screenshots and the UI handover | `UI_FINAL_HANDOVER.md` |

## Status vocabulary

These words are used with a fixed meaning everywhere in these records.

| Status | Meaning |
|---|---|
| **Verified** | The behaviour has been tested successfully, and the test run is recorded in `02-development-history/TESTING_HISTORY.md`. |
| **Implemented** | Code exists, but the behaviour has not been verified by a recorded test. |
| **Unverified** | Not yet executed or tested. |
| **Partially implemented** | Some functionality exists; named work remains. |
| **Planned** | Agreed future work. |
| **Proposed** | An idea that has not been approved. |
| **Blocked** | Progress depends on an unresolved issue or decision. |

"Verified" always means *verified in the local development environment* unless a record says otherwise. All test runs so far took place on the collaborator's development machine, not on the student's computer, where PostgreSQL and the project have not yet been set up. Nothing has been deployed.

## Rules for keeping these records

1. Update the records in the same branch as the change they describe.
2. Never mark work as verified without a recorded test run.
3. Never record evidence (screenshots, interviews, feedback) that has not actually been collected.
4. Record open decisions as open; do not settle them in the records.
5. Keep personal credentials, API keys and `.env` contents out of these files.
