# Design rationale for the report

Material for the report's Design and Implementation chapters. Each point can be traced to `UI_REFERENCE_REGISTER.md` (REF-xx), `DESIGN_SYSTEM.md` and the code. The commercial products were **studied from their public websites and help pages only**; no account was used and no user testing of those products took place.

## 1. Why this design direction

The system serves three groups with different needs: pet owners on phones who visit occasionally, clinic staff working through a day of appointments, and a platform administrator. The direction chosen is a **calm clinical interface**: light surfaces, one teal brand colour from the project's own design guide, compact statistics, and information ordered by "what needs attention now". Large decorative dashboards were rejected because the users' tasks are short and frequent (check the next visit, confirm a request, record a vaccination).

## 2. Digitail: pet-owner experience (REF-01, REF-02)

- The owner home was reordered around "upcoming" and "needs attention", following the way Digitail's pet-parent app separates upcoming visits from items that require action.
- The pet profile became a **health card**: one header identifying the pet, then its history, with due vaccinations shown on their own.
- Booking was split into **three numbered steps on one page** (pet and clinic → date and time → reason), informed by Digitail's booking stepper. The steps were reduced to three because this project has no services, addresses or forms step.
- The wording "the clinic will confirm your request" reflects the pending-until-confirmed pattern observed there.
- Consultations are grouped as *reason for visit / findings / assessment / plan*, the SOAP structure seen as tabs in Digitail's record window.

## 3. Vetspire: clinical record organisation (REF-03, REF-04)

- Vetspire presents the whole visit in one view and lets staff filter a patient's history by activity type. The patient chart here therefore has one timeline with **All / Consultations / Vaccinations** tabs instead of two separate columns.
- Records written by another clinic (visible only with the owner's consent) carry a **"Shared record"** badge, because a clinician must know who wrote a record. This is a project-specific need; the badge itself is original.

## 4. Provet: scheduling and operations (REF-05, REF-06)

- The clinic home became **"Today"**: the day's agenda (time, patient, owner, reason, vet, status) and requests awaiting confirmation, reflecting Provet's emphasis on the day's schedule with reason and clinician.
- The appointments page gained **previous day / today / next day** navigation and status filters, so staff no longer type dates.
- Provet lists no-show handling as a scheduling feature. The project already had a No-show status; it now has its own icon and colour in the agenda.
- Provet's "central oversight, local flexibility" idea informed the split between the platform administrator (clinics, accounts, audit, no health records) and each clinic's own staff and profile pages.

## 5. shadcn/ui: reusable components (REF-07 to REF-09)

shadcn/ui was checked and found compatible with Next.js 16, React 19 and Tailwind 4, but it was **not installed** (see `SHADCN_COMPATIBILITY_REVIEW.md`): it would add a second token system and several packages, and its custom select would change tested form behaviour. Its documented patterns were used as a guide instead: the alert-dialog pattern became `ConfirmButton`, and the card, badge and tabs anatomy shaped `ui.tsx`. The project uses the same icon library (Lucide), so moving to shadcn/ui later would be straightforward.

## 6. Responsiveness and accessibility (REF-10, REF-13, REF-14)

- Breakpoints follow Tailwind's defaults. The sidebar appears from 1024 px; below that a drawer is used, so tables are not squeezed on tablets. Tables and agendas stack into rows on phones.
- Contrast was **calculated** for every text colour: four failures in the original palette were fixed by new token shades (for example muted text from 4.38:1 to at least 4.5:1).
- Status is never shown by colour alone: every status badge has an icon and text (WCAG 1.4.1).
- Sensitive actions (archive pet, withdraw sharing, cancel appointment, deactivate staff, suspend clinic or user) ask for confirmation, with the safe choice focused first, as the project design guide requires.
- Dialogs and the drawer use the native `<dialog>` element, which provides focus containment and Esc to close.
- Limits: no screen-reader testing was done, and signed-in pages have not yet been checked with real data.

## 7. Original to this project

- The token set and contrast fixes; the "calm clinical" visual system (stat row, panels, timeline).
- Species avatars, the date block, the day-agenda layout and the "Shared record" marker.
- The confirmation component that works inside existing server-action forms without changing the server code.
- The development-only component gallery used to review the design without a database.
- The logo and home-page illustrations (earlier work).
