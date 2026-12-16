# Test cases

Acceptance test IDs come from `# TESTING AND ACCEPTANCE CRITERIA.txt` (TC-01..73, SEC-01..10). Where the security document uses different SEC numbers, the testing document's numbers are used (ISSUE-10). Test names in the code start with these IDs, so `grep -rn "TC-21" tests e2e` finds the test.

Files: **U** = `tests/unit/*`, **I-A** = `tests/integration/appointments.test.ts`, **I-C** = `consent-and-records.test.ts`, **I-P** = `pets-clinics-admin.test.ts`, **I-V** = `vaccinations-notifications-ai.test.ts`, **I-L** = `auth-records-dogs.test.ts`, **E-C** = `e2e/core-flows.spec.ts`, **E-S** = `e2e/security.spec.ts`.

| ID | Expected result (spec) | Automated test | Type |
|---|---|---|---|
| TC-01 | Account created | E-C "a new pet owner can register and add a pet" | E2E |
| TC-02 | Duplicate email rejected | E-S TC-02 / TC-03 | E2E |
| TC-03 | Invalid email error shown | E-S TC-02 / TC-03; U validation | E2E, unit |
| TC-04 | Valid login authenticates | I-L TC-04; all E2E logins | Integration, E2E |
| TC-05 | Wrong credentials denied | I-L TC-05; E-S TC-05 | Integration, E2E |
| TC-06 | Protected page redirects | E-C "protected pages send visitors to the login page" | E2E |
| TC-07 | Logout ends access | E-S TC-07 | E2E |
| TC-08 | Permitted role assigned | I-P TC-08 | Integration |
| TC-09 | Out-of-role feature denied | I-P TC-09 / SEC-05; U permissions | Integration, unit |
| TC-10 | Admin of unrelated clinic rejected | I-P TC-10 / TC-16; U clinic administration | Integration, unit |
| TC-11 | Assistant cannot modify consultation | I-C TC-37 / TC-39 / TC-11 | Integration |
| TC-12 | Owner cannot reach platform admin | I-P TC-12 / SEC-07; E-C admin test | Integration, E2E |
| TC-13 | Clinic created | I-P TC-13 | Integration |
| TC-14 | Clinic updated | I-P TC-14 | Integration |
| TC-15 | Clinic details displayed | I-P TC-15 / TC-26 / TC-28 | Integration |
| TC-16 | Unauthorised clinic change rejected | I-P TC-10 / TC-16 | Integration |
| TC-17 | Clinic dashboard shows only own clinic | I-P TC-17 | Integration |
| TC-18 | Pet created | I-P TC-18 | Integration |
| TC-19 | Pet updated | I-P TC-19 | Integration |
| TC-20 | Own pet displayed | I-P TC-20 / TC-23; E-S SEC-10 | Integration, E2E |
| TC-21 | Other owner's pet denied | I-P TC-21 / SEC-02; E-S SEC-10 / TC-21 | Integration, E2E |
| TC-22 | Incomplete pet data error | I-P TC-22; E-C pet form validation | Integration, E2E |
| TC-23 | Multiple pets accessible | I-P TC-20 / TC-23 | Integration |
| TC-24 | Discovery page lists clinics | I-P TC-24 / TC-25; E-C visitors | Integration, E2E |
| TC-25 | Search returns relevant clinics | I-P TC-24 / TC-25 | Integration |
| TC-26 | Clinic profile correct | I-P TC-15 / TC-26 / TC-28 | Integration |
| TC-27 | Clinic locations on map | E-C visitors (map renders with attribution) | E2E |
| TC-28 | Missing optional details handled | I-P TC-15 / TC-26 / TC-28; U openStatus | Integration, unit |
| TC-29 | Appointment created | I-A TC-29; E-C booking | Integration, E2E |
| TC-30 | Unauthorised pet booking rejected | I-A TC-30 / TC-31 | Integration |
| TC-31 | Unavailable slot rejected | I-A TC-31 (concurrent requests, database constraint) | Integration |
| TC-32 | Owner's appointments listed | I-V TC-32 / TC-34; I-A TC-32 / SEC-10 | Integration |
| TC-33 | Reschedule updates appointment | I-V TC-33 | Integration |
| TC-34 | Cancel updates status | I-V TC-32 / TC-34 | Integration |
| TC-35 | Staff view clinic appointments | I-A TC-35 / TC-36; E-C vet confirms | Integration, E2E |
| TC-36 | Unauthorised status change rejected | I-V TC-36; I-A TC-35 / TC-36; U transitions | Integration, unit |
| TC-37 | Vet creates consultation | I-C TC-37 / TC-39 / TC-11 | Integration |
| TC-38 | Permitted consultation displayed | I-C TC-38 / TC-41 | Integration |
| TC-39 | Unauthorised consultation creation rejected | I-C TC-37 / TC-39 / TC-11 | Integration |
| TC-40 | Unauthorised consultation edit rejected | I-L TC-40 (three tests) | Integration |
| TC-41 | Permitted history displayed | I-C TC-38 / TC-41 | Integration |
| TC-42 | Invalid consultation rejected | U validation; I-L (schema use) | Unit |
| TC-43 | Vaccination saved | I-V TC-43 / TC-46 | Integration |
| TC-44 | Vaccination history displayed | I-V TC-44 | Integration |
| TC-45 | Invalid vaccination rejected | I-V TC-45; U validation | Integration, unit |
| TC-46 | Reminder created from valid date | I-V TC-43 / TC-46 | Integration |
| TC-47 | Due reminder handled | I-V TC-47 (sent once, not repeated); U reminders | Integration, unit |
| TC-48 | Unauthorised vaccination change rejected | I-V TC-48 | Integration |
| TC-49 | Consent recorded | I-C TC-49 / TC-50 | Integration |
| TC-50 | Vet with consent sees records | I-C TC-49 / TC-50 | Integration |
| TC-51 | No consent, access denied | I-C TC-51 / SEC-06 | Integration |
| TC-52 | Unrelated clinic denied | I-C TC-52 / SEC-03 | Integration |
| TC-53 | Withdrawal stops access | I-C TC-53 / TC-55 | Integration |
| TC-54 | Unauthorised consent grant rejected | I-C TC-54 | Integration |
| TC-55 | Consent history displayed | I-C TC-53 / TC-55 (row kept as WITHDRAWN) | Integration |
| TC-56 | Email notification processed | I-V TC-56 | Integration |
| TC-57 | Email failure handled | I-V TC-57 | Integration |
| TC-58 | No unnecessary private info in notifications | I-V TC-58 | Integration |
| TC-59 | Pet-care question answered | I-V TC-59 / TC-60 (AI service stubbed) | Integration — **live AI not tested** |
| TC-60 | Unrelated question handled | I-V TC-59 / TC-60 checks safety prompt only | Integration — **response quality not tested** |
| TC-61 | Unauthorised summary rejected | I-V TC-61 | Integration |
| TC-62 | Summary from authorised records | I-V TC-62 (stubbed; checks data sent) | Integration |
| TC-63 | Summary labelled and needs review | UI text present in `ai-summary-button.tsx`; no automated test | **Manual check needed** |
| TC-64 | AI unavailable handled | I-V TC-64 | Integration |
| TC-65 | Map displayed | E-C visitors | E2E |
| TC-66 | Clinic markers correct | E-C visitors (partial: map loads) | E2E — markers not individually asserted |
| TC-67 | Route calculated | U dijkstra, geography, road graph builder | Unit |
| TC-68 | Road data unavailable message | U dijkstra "returns null when unreachable"; snapping area check | Unit — UI message not E2E tested |
| TC-69 | Distance-based algorithm | U dijkstra "finds the shortest path and its distance" | Unit |
| TC-70 | Guidance displayed | E-S TC-70 / TC-73 | E2E |
| TC-71 | Valid dog info accepted | I-L TC-71 / TC-73 | Integration |
| TC-72 | Incomplete info flagged | I-L TC-72; U dog registration | Integration, unit |
| TC-73 | Prepared info displayed | I-L TC-71 / TC-73; E-S TC-70 / TC-73 | Integration, E2E |
| SEC-01 | Unauthenticated endpoint rejected | E-S SEC-01 | E2E |
| SEC-02 | Other owner's pet denied | I-P TC-21 / SEC-02 | Integration |
| SEC-03 | Unrelated clinic records denied | I-C TC-52 / SEC-03; E-S SEC-03 / SEC-04 | Integration, E2E |
| SEC-04 | Assistant restricted clinical op denied | I-C SEC-04; E-S SEC-03 / SEC-04 | Integration, E2E |
| SEC-05 | Self-assigned admin role rejected | I-P TC-09 / SEC-05 | Integration |
| SEC-06 | No valid consent, denied | I-C TC-51 / SEC-06 | Integration |
| SEC-07 | Restricted audit logs denied | I-P TC-12 / SEC-07 | Integration |
| SEC-08 | Malicious input handled | E-S SEC-08 (two tests: API input, HTML in pet name) | E2E |
| SEC-09 | No internal details exposed | E-S SEC-08 / SEC-09 | E2E |
| SEC-10 | URL/ID tampering denied | E-S SEC-10 / TC-21; I-A TC-32 / SEC-10 | Integration, E2E |
