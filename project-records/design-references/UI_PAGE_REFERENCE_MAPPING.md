# UI page reference mapping

Every existing major page, audited from the source code on branch `feature/ui-ux-redesign` (16 Dec 2026). For each page the entry records:
- **Now:** current implementation, strengths (+) and weaknesses (−).
- **Plan:** the proposed design.
- **Ref:** the reference used (IDs from `UI_REFERENCE_REGISTER.md`).
- **Components:** components used.
- **Resp. / A11y:** responsive and accessibility notes.
- **Type:** whether the change is **V** (visual only) or **F** (changes behaviour in the browser). No change in this table alters server logic, data access or permissions.

Routes were verified by listing `src/app/**/page.tsx`. Nothing below is assumed.

Reference shorthand:
- REF-01 Digitail home: SOAP tabs, booking stepper, appointment cards.
- REF-02 Digitail Pet Parent help: owner home, Health Card, pending state.
- REF-03 / REF-04 Vetspire: single patient view, records filterable by type and date.
- REF-05 / REF-06 Provet: day schedule with reason and clinician, central oversight.
- GUIDE: the project's `# UIUX DESIGN GUIDE.txt`.

## Shared (all signed-in areas)

| Item | Detail |
|---|---|
| **App shell** `components/app-shell.tsx` | **Now:** sidebar from `md`, text-only links, mobile `<details>` menu. + Role-filtered navigation, account block. − No icons. The context line is small. The sidebar appears at 768 px and squeezes tables. `<details>` neither closes after navigation nor contains focus. **Plan:** sidebar from `lg` with icons and a context block (role, plus clinic for staff); top bar + native `<dialog>` drawer below `lg`. **Ref:** GUIDE §4, REF-02 (persistent pets/calendar navigation). **Components:** AppShell, NavLink (icon), MobileNav. **Resp.:** drawer < 1024 px. **A11y:** `aria-current`, Esc closes, focus returns to the Menu button. **Type:** V + F (drawer behaviour). |
| **UI kit** `components/ui.tsx` | **Now:** Button, Card, Badge, Alert, Field, Table, EmptyState, StatCard. + Small, consistent, typed. − 30 px statistic cards; badges are colour-only; error text and muted text below 4.5:1; input borders 1.24:1. **Plan:** the tokens and components in `DESIGN_SYSTEM.md`. **Type:** V. |
| **Status display** `lib/format.ts` `STATUS_TONE` | **Now:** tone per status. **Plan:** add an icon per status (StatusBadge). **Type:** V. |

## Public experience

| Page | Now | Plan | Ref | Type |
|---|---|---|---|---|
| Home `/` | Redesigned in PR #2: valley route map, pet line-up, schedule preview. + Distinctive and on-topic. − None blocking. | Keep the layout. Align only the tokens (muted colour) and the header's mobile menu. | GUIDE §5.1 | V |
| Header (public) | Sticky; "Clinic map" hidden below 640 px. | Mobile Menu drawer exposing every link. | GUIDE §4.2 | V + F |
| Clinic directory `/clinics` | Search + area filter, cards with live open status and services. + Clear, live status. − "Open now" text 4.25:1; custom SVG pin icon. | Lucide icons; success-ink for open status; result count read out with `role="status"`. | REF-02 ("Discover Clinics"), GUIDE §9.1 | V |
| Clinic profile `/clinics/[slug]` | About, services, directions, contact, hours. − Book button only in the header; today's hours not highlighted; the email is not a link. | Summary header with open-now status and contact icons; today's row highlighted in the hours list; `mailto:` link. | GUIDE §9.1 | V |
| Clinic map `/clinics/map` | Route finder + Leaflet map with attribution. + Wording correct ("shortest road distance"). | Icons on the location and route buttons only; wording unchanged. | GUIDE §9.2–9.3 | V |
| Login `/login`, Register `/register` | Centred card; show-password control; validation. + Accessible labels, keeps values. − Plain, no product context. | Split layout from `lg`: the form plus a short panel saying what the account gives. Labels and button texts unchanged (E2E tests depend on them). | GUIDE §5.2–5.3 | V |
| 404 / error | Plain centred text. | Icon, the same copy and actions. | — | V |

## Pet owner area (`/owner`, primary reference: Digitail)

| Page | Now | Plan | Ref | Type |
|---|---|---|---|---|
| Dashboard `/owner` | Four large statistic cards, then upcoming appointments, vaccination reminders, pets. − Statistics dominate; nothing groups "what needs me". | Order: compact stat row → **Upcoming appointments** (next visit emphasised) and **Needs attention** (due/overdue vaccinations, unread notifications) → **My pets** with avatars → quick actions. | REF-02 (home: Upcoming / Requires Attention), GUIDE §6.1 | V |
| My pets `/owner/pets` | Cards with name, species, breed, sex, age. | Cards with PetAvatar; archived pets marked with a badge + text. | REF-02 (Pets tab), GUIDE §6.2 | V |
| Pet profile `/owner/pets/[petId]` | Profile list, sharing card, two-column history, archive button with no confirmation. | **PetIdentity** header; side panel with key facts + sharing; history as a **filterable timeline** (All / Consultations / Vaccinations) with **due vaccinations shown separately**; archive behind a confirmation dialog. | REF-02 (Health Card tabs, Preventive), REF-04 (filter by type), GUIDE §6.3, §6.6, §13 | V + F (confirmation) |
| Add / edit pet | Two-column form in a card. | Same fields and names; grouped as "Identity" and "Health details". | GUIDE §11 | V |
| Appointments `/owner/appointments` | Two tables (upcoming, past). − Tables are awkward on phones. | Stacked rows: date block, pet, clinic, status badge; "Upcoming" and "Past and cancelled" sections. | REF-02 (Appointments tab), GUIDE §6.4 | V |
| Appointment detail | Status, details, change controls, history list. | Summary panel with icons; the **change cut-off stated up front**; status history as a timeline; **cancel goes through an explicit confirmation step** (the existing two-step flow is kept). | REF-02 (cut-off, cancel with reason) | V |
| Book `/owner/appointments/new` | Pet, clinic, date, slot grid, reason. | Same form split into **numbered steps on one page** (1 Pet and clinic → 2 Date and time → 3 Reason); "the clinic will confirm" explained beside the submit button. | REF-01 (booking stepper), REF-02 (booking steps, pending confirmation) | V |
| Record sharing `/owner/sharing` | Grant form + history table; withdraw is immediate. − No confirmation; the receiving clinic is not emphasised. | The grant panel states plainly who receives access and what; the history shows the receiving clinic first; **withdraw behind a confirmation dialog** naming the pet and clinic. | GUIDE §6.7, §13, §14 | V + F |
| Notifications | List with a New badge. | Icon per unread item; unread items tinted. | REF-02 (notifications) | V |
| Pet-care assistant | Warning + chat. | Same safety notice; message bubbles labelled; loading uses `role="status"`. | GUIDE §10 | V |
| Dog registration help | Checklist with status badges. | Status badges gain icons; wording unchanged (a Bill, preparation only). | Project scope | V |

## Clinic area (`/clinic/[clinicId]`, references: Digitail + Vetspire, scheduling: Provet)

| Page | Now | Plan | Ref | Type |
|---|---|---|---|---|
| Choose clinic `/clinic` | List of clinics. | Same, with icons and roles. | — | V |
| Dashboard | Four large statistics; today's list; pending list. | Compact stat row; **Today's agenda** (time, pet with avatar, owner, vet, status) and **Requests awaiting confirmation**; a "My patients today" note for vets. | REF-06 (today's schedule with reason and clinician), REF-01 (appointment cards) | V |
| Appointments | Date + status form, then a table. − Moving a day means typing a date. | **Day agenda** with Previous day / Today / Next day links, status filter, "Only mine" for vets; rows show time, pet + species, owner, reason, vet, status; stacked on mobile. The same query parameters are kept (`date`, `status`, `mine`). | REF-06 (calendar, reason, clinician, no-show handling) | V |
| Appointment detail | Details, assign vet, status buttons, cancel form. | Summary panel; actions grouped as "Next step"; **cancel behind a confirmation dialog**; status history as a timeline. The button label "Confirm" is kept. | REF-06, REF-01 | V + F |
| Patients | Search + table. | Table with PetAvatar; search unchanged. | REF-04 | V |
| Patient chart `/patients/[petId]` | Header, sharing alert, owner facts, AI panel, two-column history. | **PetIdentity** with owner contact; sharing state as a clear banner; actions (Add consultation, Record vaccination); **health timeline filterable by type**; records from other clinics marked "Shared record" with an icon. | REF-03 (one view of the whole visit), REF-04 (filter by activity type), REF-01 (SOAP) | V |
| Consultation form | Fields in one column. | Fields grouped into **Subjective / Objective / Assessment / Plan** fieldsets (same field names). Owner-visible fields are marked. | REF-01 (SOAP tabs), GUIDE §7.3 | V |
| Vaccination form | Two-column form. | Grouped into "Vaccine" and "Reminder"; states that the next due date triggers the owner reminder. | GUIDE §7.4 | V |
| Staff | Table + add form; deactivate is immediate. | Table with role badges; **deactivate behind a confirmation dialog**. | GUIDE §7.5 | V + F |
| Clinic profile | Details form, hours, services. | Same, with section icons and a note that the details are public. | GUIDE §7 | V |
| Activity log | AuditTable. | Outcome badges with icons; monospace action names. | REF-05 (oversight) | V |

## Platform administration (`/admin`, reference: Provet multi-location)

| Page | Now | Plan | Ref | Type |
|---|---|---|---|---|
| Dashboard | Five statistic cards + denied attempts. | Compact stat row; "Recent denied access attempts"; reminder that health records are not visible here. | REF-05 ("Central oversight. Local flexibility."), GUIDE §8.1 | V |
| Clinics, clinic detail, new clinic | Table; edit form; status buttons (suspend is immediate). | Table with status badges; **suspend behind a confirmation dialog**. | GUIDE §8.2 | V + F |
| Users | Filter + table; suspend is immediate. | **Suspend behind a confirmation dialog**. | GUIDE §8.3 | V + F |
| Audit log | Filter + table. | Outcome badges with icons. | — | V |

## Account `/account`

Standalone page with a logo bar. Plan: the same bar, plus a link back to the dashboard. The forms are unchanged. **Type:** V.

## Not changed

- API routes, server actions, `src/server/**` (DAL, auth, permissions, audit) and the Prisma schema.
- Home-page illustrations from PR #2 (only colour tokens are aligned).

## Implementation status (16 December 2026)

"Built" means the page code was changed as planned and passes typecheck, lint and the production build. "Viewed" means the final page was opened in a browser. Signed-in pages could not be viewed with real data because no database was used for this work; their shared components were viewed in the development gallery (`/ui-preview`).

| Area | Pages | Status | Differences from the plan |
|---|---|---|---|
| Public | Header, directory, clinic profile, map | Built | Header drawer viewed in the gallery (same `MobileNav` component). Directory and profile not viewed (they read clinics from the database). |
| Auth | Login, register | Built and viewed (desktop and phone) | — |
| Errors | 404 | Built and viewed | Error page built, not triggered. |
| Owner | All pages in the table above | Built | Pet form groups are named "About your pet" and "Identification and health". The cancel flow on the appointment detail keeps its existing two-step form rather than a dialog. |
| Clinic | All pages in the table above | Built | The vet note is an "Assigned to me today" statistic plus "(you)" beside the vet's own rows. Owner-visible consultation fields carry a "Visible to the owner" hint. |
| Admin | All pages in the table above | Built | — |
| Account | `/account` | Built | Uses the existing logo bar and a "Back to dashboard" button. |
| Home | `/` | Unchanged apart from tokens | — |
