# UI reference register

Every external website used as a UI/UX or technical reference for the Pet Clinic Management System. Each row records what was actually seen, how it was accessed, and what it informed.

**Rules applied**
- Only pages that loaded are marked *Directly inspected*. A page that could not be read is recorded as such and no observations are claimed for it.
- Observations describe public marketing or help pages only. No commercial product was used, logged into or tested. No formal user testing of commercial products took place.
- Screens shown as images (screenshots, videos) on commercial pages were generally **not readable** through text access. Where a page was viewed in a browser, only what was visible on screen is recorded.
- Nothing was copied: no images, icons, code, branding, colours or wording from these products are used in the application. See `ASSET_AND_ATTRIBUTION_REGISTER.md`.

**Access methods**
- *Text fetch*: the page HTML was retrieved and its text read (images not visible).
- *Browser view*: the page was opened in a desktop browser (Chromium, 1920 px wide) and the visible screen was read.

## A. Veterinary product references

| ID | URL (as read) | Page | Accessed | Method | Status |
|---|---|---|---|---|---|
| REF-01 | https://digitail.com/ | Digitail home page ("The all-in-one software for better veterinary care.") | 16 Dec 2026 | Text fetch **failed (HTTP 403)**; then browser view succeeded | Directly inspected (browser view, first two screens only) |
| REF-02 | https://help.digitail.io/en/articles/12601847-how-to-use-the-digitail-pet-parent-app-to-manage-your-pet-s-care (redirects to `.../12601847-use-the-digitail-pet-parent-app`) | "Use the Digitail Pet Parent App" help article | 16 Dec 2026 | Text fetch | Directly inspected (text; the ~10 embedded screenshots were not visible) |
| REF-03 | https://www.vetspire.ai/ | Vetspire home page ("Cloud-based veterinary PIMS") | 16 Dec 2026 | Text fetch | Directly inspected (text; chart images not visible) |
| REF-04 | https://www.vetspire.ai/features/medical-records | Vetspire "Medical Records" feature page | 16 Dec 2026 | Text fetch | Directly inspected (text; encounter screenshots not visible) |
| REF-05 | https://www.provet.com/ | Provet home page | 16 Dec 2026 | Text fetch | Directly inspected (text; product images not visible) |
| REF-06 | https://www.provet.com/product/features | Provet "Run your entire day with Provet" features page | 16 Dec 2026 | Text fetch | Directly inspected (text; one calendar image read from its alt text only) |

### REF-01 Digitail home page
- **Observed (browser view):** top navigation of five items (Platform, Why Digitail, Customers, Plans, Resources), "Sign In" and one pill-shaped call-to-action button. Large centred headline, then a row of six feature chips (Client communication, Calendar + online booking, Medical records, AI workflows, Payment processing, Flowboard) above product mock-ups.
- **Product mock-ups visible on screen:**
  - A medical-record window with tabs labelled *Summary, Documents, Medication, Subjective, Objective, Assessment, Plan, Billing*. This is a SOAP-structured record split into tabs.
  - A booking flow with a numbered stepper (*Availability → Configure → Summary*) and staff chips including *Any Staff*.
  - A "flowboard" of appointment cards. Each card shows the visit type, time, a small status chip (e.g. *Confirmed*), the pet name, the owner and the clinician, plus inline actions (*Check In*, *Open New SOAP*, *Add Appointment*).
- **Page structure (headings read from the page):** sections for each clinic area (Kennel & Grooming, Admin Office, Exam Room, Treatment Area, Laboratory & Pharmacy, Reception, Pet's Home). Then sections on client retention, AI workflows, revenue and "real-time visibility", and finally migration and support.
- **Visual style (measured in the browser):** body font *DM Sans*, dark teal text (`rgb(5, 62, 74)`), light teal gradient hero, pale lime call-to-action button, fully rounded buttons and chips.
- **Informed:** the SOAP grouping of consultation records and the consultation form. The stepped booking form. Appointment rows that show time, pet, owner, clinician and status together, with the next action beside them.
- **Not adopted:** the lime/teal brand colours, the DM Sans font, pill-shaped buttons, gradients and the marketing layout.
- **Limitations:** only the first two screens were viewed. The product mock-ups are marketing images, not the working product. The clinic application itself sits behind a login and was not seen.

### REF-02 Digitail Pet Parent App help article
- **Observed (text):** the owner app's home shows *Get in touch with your clinics*, *Upcoming Appointments*, *Requires Attention* and *Latest Visit Summaries*. Navigation is a bottom menu with a "+" button, a calendar, chat and a paw-print "Pets" tab, plus an account menu.
- Booking is a seven-step flow: clinic, pet(s), service, date/time/staff, address, phone/reason, forms, then *Send Request*. Requests show as *Pending Confirmation* until the clinic accepts or proposes another time.
- Reschedule and cancel are allowed up to a clinic-set cut-off. Cancelling requires a reason.
- The pet profile is a *Health Card* with tabs: *Overview* (weight, allergies), *Preventive* (medications, vaccinations, with a *Share* option for proof of vaccination), *Medications* and *Memberships*. Empty tabs show messages such as "No memberships yet". A green check badge marks a profile the clinic has verified.
- Visit summaries (diagnoses, recommendations, discharge instructions) appear after the clinic closes the visit, with a notification.
- Notification settings are per clinic and per channel (email, SMS, push).
- **Informed:**
  - An owner dashboard ordered as *upcoming appointments → needs attention → pets → recent visits*.
  - A pet profile shown as an identity header plus tabs.
  - Vaccinations separated into due and history.
  - The "pending until the clinic confirms" wording.
  - A visible change cut-off on appointment detail.
- **Not adopted:** chat, payments, memberships, diary updates, magic-link sign-in and mobile bottom navigation. These are outside the agreed scope or need external services.
- **Limitations:** the screenshots and the interactive walkthrough in the article were not visible.

### REF-03 Vetspire home page
- **Observed (text):**
  - Section "All-in-one platform": "The patient's medical record is where the work begins". Sub-points *One view of the whole visit* ("everything … on a single page, so no one has to dig through tabs"), *Write it once*, and *Bella is Bella at every hospital* (one record that follows the patient across locations).
  - Navigation groups features under "Platform" and "By practice type".
- **Informed:**
  - The vet patient chart opens with a single patient summary (identity, owner contact, sharing status), so the essentials are visible without opening a tab.
  - The cross-clinic view clearly marks records written at another clinic.
- **Limitations:** chart images were not visible. The scheduling and dashboard sub-pages were not fetched.

### REF-04 Vetspire Medical Records feature page
- **Observed (text):**
  - Key features: *Encounter-Centered Design* ("from intake to discharge"), *Real-Time, Multi-User Editing*, and *Shareable & Filterable Records* ("Filter entries by activity type or date").
  - *Highly Customizable Input Types*, and *Dual-Focus Output* (fast staff input, clear shared output).
  - The "A Look Inside the Patient Chart" list includes medical and immunisation history, encounter notes and reminders.
- **Informed:**
  - The health history is filtered by activity type (All / Consultations / Vaccinations).
  - Records are ordered by date.
  - Consultation entries keep fast-scanning headings, with detail beneath.
- **Not adopted:** multi-user live editing, labs, billing, the whiteboard and specialty apps (out of scope).
- **Limitations:** the encounter and NOVABoard images were not visible.

### REF-05 Provet home page
- **Observed (text):**
  - Feature cards with one-line claims, e.g. Online Booking ("Clients book, confirm, and create a profile without calling"), Multi-Location ("Central oversight. Local flexibility.") and Reporting ("Dashboards that show what matters without digging").
  - Enterprise use cases mention role-based access and group-wide reporting.
- **Informed:**
  - Platform administration stays separate from clinic operations: central oversight of clinics and accounts, while each clinic works in its own space.
  - Dashboards show a small number of actionable figures, not large statistics.
- **Limitations:** product images were not visible.

### REF-06 Provet features page
- **Observed (text):**
  - The information architecture follows the visit journey, in five stages: *Before Check-in, Check-in, Consultation, Checkout, After Checkout*.
  - Calendar: "A clear view of today's schedule with visit reason, patient history summary, and clinician assigned to the exam — ready for check-in." *Shift & resource views* show clinicians side by side to avoid double-booking. *Fast reschedule & no-show handling* ("mark no-shows with reasons").
  - The *Dashboard* gives "a snapshot of each patient and the reason they've come in".
  - Calendar image alt text: a calendar for one day showing consultations, vaccinations, surgeries and breaks.
- **Informed:**
  - Clinic appointments become a **day agenda**: time, pet and species, owner, reason, assigned vet and status on each row, with previous/next-day navigation and a "Today" shortcut.
  - The clinic dashboard leads with today's schedule and pending requests.
- **Not adopted:** drag-and-drop calendars, resource/room views, triage boards, payments and analytics. These are out of scope or need data the system does not hold.
- **Limitations:** images were not visible. No dedicated staff-rota feature was described.

## B. Technical and accessibility references

| ID | URL | Page | Accessed | Method | Status |
|---|---|---|---|---|---|
| REF-07 | https://ui.shadcn.com/docs | shadcn/ui introduction | 16 Dec 2026 | Text fetch | Directly inspected |
| REF-08 | https://ui.shadcn.com/docs/components | shadcn/ui component list | 16 Dec 2026 | Text fetch | Directly inspected |
| REF-09 | https://ui.shadcn.com/docs/tailwind-v4 | shadcn/ui Tailwind v4 notes | 16 Dec 2026 | Text fetch | Directly inspected |
| REF-10 | https://tailwindcss.com/docs/responsive-design | Tailwind CSS responsive design (docs v4.3) | 16 Dec 2026 | Text fetch | Directly inspected |
| REF-11 | https://tailwindcss.com/docs | Tailwind CSS documentation home | not separately read | — | Identified only (supplied in the brief) |
| REF-12 | https://lucide.dev/ and https://lucide.dev/guide/ | Lucide home page and guide | 16 Dec 2026 | Text fetch | Directly inspected |
| REF-13 | https://www.w3.org/TR/WCAG22/ | WCAG 2.2, W3C Recommendation 12 December 2024 | 16 Dec 2026 | Text fetch (truncated after the contents) | Directly inspected (status line, new-criteria list, contents) |
| REF-14 | https://www.w3.org/WAI/WCAG22/quickref/ | How to Meet WCAG (Quick Reference) | 16 Dec 2026 | Text fetch (truncated) | Directly inspected (criterion titles) |

Key facts taken from these pages:
- **REF-07:** shadcn/ui says it is "not a component library"; it distributes component source code that the project copies in and owns. The licence was not stated on the page read.
- **REF-08:** the list includes Alert, Badge, Button, Calendar, Card, Dialog, Dropdown Menu, Field, Input, Select, Sheet, Sidebar, Skeleton, Table, Tabs and Tooltip, among about 70 others.
- **REF-09:**
  - "All components are updated for Tailwind v4 and React 19."
  - The update command lists `@radix-ui/*`, `lucide-react`, `tailwind-merge` and `clsx`.
  - `tailwindcss-animate` is replaced by `tw-animate-css`.
- **REF-10:** default breakpoints `sm` 40rem (640 px), `md` 48rem (768 px), `lg` 64rem (1024 px), `xl` 80rem (1280 px), `2xl` 96rem (1536 px). The system is mobile-first.
- **REF-12:** "Released under the ISC License"; tree-shakable; default icon size 24 px and stroke width 2 px.
- **REF-13 / REF-14:** criteria used are 1.4.1 Use of Color, 1.4.3 Contrast (Minimum), 1.4.10 Reflow, 1.4.11 Non-text Contrast, 2.4.7 Focus Visible, 2.4.11 Focus Not Obscured (Minimum), 2.5.8 Target Size (Minimum), 3.2.3 Consistent Navigation, 3.3.2 Labels or Instructions, 3.3.7 Redundant Entry, 3.3.8 Accessible Authentication (Minimum) and 4.1.3 Status Messages.
  - The 24 × 24 CSS px wording of 2.5.8 was not in the truncated text read. It should be confirmed on the W3C *Understanding* page before it is quoted in the report.

## C. Project's own sources (not external)
- `# UIUX DESIGN GUIDE.txt` (project specification, kept with the student's planning notes outside this repository, not committed here): source of the original palette (primary `#176B65`), typography suggestions, page lists and the required confirmation, loading, empty and error states.

## D. Reference audit (16 December 2026, final review)

- Every entry was re-read against the implementation. Observations are limited to what was seen on the recorded date; no product was used with an account, and no formal user testing of any commercial product took place.
- REF-01 was viewed in a browser because the text fetch returned 403 (recorded in the entry). No screenshot of it was kept or committed.
- REF-11 is identified only (no specific observation is relied on).
- WCAG 2.2 success criterion 2.5.8 (target size): its exact wording was **not** read for this work. The 32–40 px control heights are a project choice; quote the criterion only after reading it at REF-13.
- No colours, fonts, logos, images, screenshots or wording of the referenced products are used in the application (see `ASSET_AND_ATTRIBUTION_REGISTER.md`).
