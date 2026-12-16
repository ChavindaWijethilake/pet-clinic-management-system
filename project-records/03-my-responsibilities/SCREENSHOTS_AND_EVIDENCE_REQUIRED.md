# Screenshots and evidence required

None of these screenshots exist yet. Take them after completing `MANUAL_ACTIONS_REQUIRED.md` section A, with the demonstration seed loaded (fictional data only).

**How:** Browser window about 1366×768, zoom 100%. Save as PNG in `project-records/05-testing-and-evidence/screenshots/` using the file name given. After saving, mark it as collected in `05-testing-and-evidence/SCREENSHOT_REGISTER.md`. Do not edit screenshots beyond cropping.

The development password for every demo account is printed by `npm run db:seed`.

| ID | What it shows | Log in as | Page and action | Must be visible | File name | Report section |
|---|---|---|---|---|---|---|
| E-01 | Public home page | (none) | `/` | Hero with the valley map and route | `e01-home.png` | 4 Product Implementation |
| E-02 | Clinic directory with search | (none) | `/clinics`, search "Kandy" | Clinic cards, open/closed status | `e02-clinic-directory.png` | 4 |
| E-03 | Clinic map | (none) | `/clinics/map` | Markers and the OpenStreetMap attribution | `e03-clinic-map.png` | 4 |
| E-04 | Shortest road-distance route | (none) | `/clinics/map`, choose a start point and a clinic, calculate | Route line and the distance in km, wording "shortest road distance" | `e04-route.png` | 4 |
| E-05 | Registration validation | (none) | `/register`, submit with an invalid email | Field error message | `e05-register-validation.png` | 5 Validation |
| E-06 | Owner dashboard | owner1 | `/owner` | Pets and upcoming items | `e06-owner-dashboard.png` | 4 |
| E-07 | Pet profile | owner1 | `/owner/pets`, open Max | Pet details and health history | `e07-pet-profile.png` | 4 |
| E-08 | Booking an appointment | owner1 | `/owner/appointments/new`, choose pet, clinic, date | Free time slots | `e08-booking.png` | 4 |
| E-09 | Appointment detail and history | owner1 | `/owner/appointments`, open one | Status and status history | `e09-appointment-detail.png` | 4 |
| E-10 | Granting record sharing | owner1 | `/owner/sharing` | Grant form (clinic, scope, end date) and existing consents | `e10-sharing.png` | 4 |
| E-11 | Clinic appointments list | vet1 | `/clinic/…/appointments` | Appointments with statuses | `e11-clinic-appointments.png` | 4 |
| E-12 | Patient record (vet view) | vet1 | Patients → Max | Consultations and vaccinations | `e12-patient-record.png` | 4 |
| E-13 | New consultation form | vet1 | Max → New consultation | The form | `e13-consultation-form.png` | 4 |
| E-14 | Recording a vaccination | vet1 | Max → Record vaccination | Form with next due date | `e14-vaccination-form.png` | 4 |
| E-15 | Access denied to another clinic's records | vet2 | Open the Kandy clinic's patient URL for Max | "Not found" page | `e15-cross-clinic-denied.png` | 5 Validation (SEC-03) |
| E-16 | Consent in action | vet2 | Same pet after owner1 grants consent to Katugastota | Shared records now visible | `e16-consent-granted.png` | 5 Validation (TC-50) |
| E-17 | Clinic activity (audit) log | clinicadmin1 | `/clinic/…/audit` | Record views and denials | `e17-audit-log.png` | 4 / 5 |
| E-18 | Platform administration | admin | `/admin`, `/admin/users` | Counts and user list, no clinical data | `e18-admin.png` | 4 |
| E-19 | Dog-registration preparation | owner1 | `/owner/dog-registration` | Checklist and the "preparation aid only" notice | `e19-dog-registration.png` | 4 |
| E-20 | Vitest result | (terminal) | `npm test` | "112 passed" (or the current number) | `e20-vitest.png` | 5 Validation |
| E-21 | Playwright result | (terminal) | `npx playwright test` | "14 passed" (or the current number) | `e21-playwright.png` | 5 Validation |
| E-22 | Notifications | owner1 | `/owner/notifications` | Appointment and reminder notifications | `e22-notifications.png` | 4 |
| E-23 | AI assistant | owner1 | `/owner/assistant` | **Only after a provider is configured.** Answer with the AI label and disclaimer | `e23-ai-assistant.png` | 4 (if implemented) |
| E-24 | AI summary with review notice | vet1 | Patient → AI summary | **Only after a provider is configured.** Draft summary marked as needing vet review | `e24-ai-summary.png` | 4 (if implemented) |

## Other evidence to collect

| ID | Evidence | Who | Report section |
|---|---|---|---|
| EV-01 | Case-study visit notes and how permission was given (T-05) | Student | 2 Analysis |
| EV-02 | Supervisor meeting notes and agreements (T-07) | Student | 6 Critical Review |
| EV-03 | Usability test results, only after approval (T-14) | Student | 5 Validation |
| EV-04 | Gantt chart from the proposal (T-09) | Student | 1.9 Work plan |
