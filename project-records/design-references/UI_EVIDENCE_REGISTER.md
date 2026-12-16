# UI evidence register

Screenshots of this application only, all in `project-records/design-references/screenshots/`. Captured on **16 December 2026** from the local development server (Chromium via Playwright). Sample content in the gallery is fictional ("Sample Owner", "Sample Clinic One", `example.com`). The round "N" button in some images is the Next.js development indicator; it does not appear in production.

| Application page | Purpose | Screenshot | Viewport | Visible implemented features | Related design decision | Verification status |
|---|---|---|---|---|---|---|
| Component gallery `/ui-preview` (development only) | Show the shared components together with fictional data | `ui-gallery-desktop-1440.png` (full page) | 1440 × 900 | Sidebar with icons, context block and unread badge; owner welcome header; compact stat row; upcoming appointment rows with date blocks; clinic day agenda (time, patient, owner, reason, vet, status); pet header; owner/microchip details; shared-record banner; vaccinations due (overdue, due soon); health history tabs and SOAP-grouped consultations; status badges with icons; alerts; numbered field group with an error; empty state | DESIGN_SYSTEM §§2–6; mapping: owner dashboard, patient chart, clinic agenda | Verified (rendered and inspected) |
| Component gallery, phone | Responsive layout | `ui-gallery-mobile-390.png` (full page) | 390 × 844 | Top bar with Menu; stat row in two columns; stacked agenda rows; stacked consultation sections; no horizontal scrolling | DESIGN_SYSTEM responsive rules; WCAG 1.4.10 | Verified (`scrollWidth` 390) |
| Mobile navigation drawer | Navigation below 1024 px | `ui-mobile-nav-drawer-390.png` | 390 × 844 | Drawer with context, icons, current page, unread badge, account links; dimmed page behind | Native `<dialog>` drawer; focus handling | Verified (focus on Close; Esc closes; focus returns) |
| Confirmation dialog | Sensitive action confirmation | `ui-confirm-dialog-desktop-1440.png` | 1440 × 900 | Title naming pet and clinic; consequence sentence; "Keep sharing" (focused) and "Withdraw sharing" (danger) | GUIDE §13; DESIGN_SYSTEM ConfirmButton | Verified in gallery; **not** verified submitting to a real action |
| Login `/login` | Sign-in page | `login-desktop-1440.png` | 1440 × 900 | Two-panel layout from `lg`: context panel and form; required markers; Show password | Mapping: Login/Register | Verified (signed-out browser, status 200) |
| Login `/login`, phone | Sign-in on phone | `login-mobile-390.png` (full page) | 390 × 844 | Single column; context panel hidden | Responsive rules | Verified |
| Register `/register` | Owner registration | `register-desktop-1440.png` (full page) | 1440 × 900 | Two-panel layout; form fields unchanged | Mapping: Login/Register | Verified |
| Register `/register`, phone | Registration on phone | `register-mobile-390.png` (full page) | 390 × 844 | Single column form | Responsive rules | Verified |
| Not found | 404 state | `not-found-mobile-390.png` | 390 × 844 | Icon, heading, explanation, two actions | DESIGN_SYSTEM states | Verified (status 404) |

## Not captured

Signed-in pages with real data (owner, clinic and admin areas), the public directory, clinic profile and map. They read from the database, which was not used for this work. Capture them after the database is set up (see `UI_FINAL_HANDOVER.md`).
