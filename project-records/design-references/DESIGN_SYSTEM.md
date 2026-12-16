# Design system

The visual and interaction rules for the Pet Clinic Management System. This is an original design for this project. Its starting point is the project's own UI/UX design guide (`# UIUX DESIGN GUIDE.txt`, palette and page structure). The way information is organised is informed by the references in `UI_REFERENCE_REGISTER.md`; no colours, fonts, assets or layouts were copied from them.

All tokens live in `src/app/globals.css` (`@theme`). Shared components live in `src/components/ui.tsx` and the files listed in section 9.

## 1. Visual direction

**"Calm clinical."** A quiet, light interface in which the pet and the next action are the most visible things on every screen.
- Teal is reserved for actions, links and the current location. Status colours appear only inside status badges and alerts.
- Information is grouped in bordered white panels on a light grey-green canvas. There are no gradients, and depth comes from borders rather than shadows.
- Each pet is identified the same way everywhere: a species avatar, the name and a short identity line. This applies to the owner's pet profile, the vet's patient chart, appointment rows and the dashboards (an idea taken from the Digitail Health Card in REF-02, implemented independently).
- Clinical records are ordered by date and filterable by type (REF-04). Consultations are grouped as *Subjective / Objective / Assessment / Plan* (REF-01).
- Clinic operations are built around **today** (REF-06): a day agenda with time, pet, owner, reason, clinician and status on one row.
- Motion is limited to the public home page (existing work) and to short state changes. All motion stops under `prefers-reduced-motion`.

What we deliberately avoid (from the brief):
- Large statistic tiles. Dashboards use one compact row of figures.
- Decorative gradients.
- Rounded "bubble" cards (cards use 12 px corners, controls 8 px).
- More than one accent colour.
- Mixed icon sets.

## 2. Colour

Contrast ratios were calculated with the WCAG relative-luminance formula on 16 Dec 2026.

| Token | Value | Use | Contrast |
|---|---|---|---|
| `brand-50` | `#eef7f6` | Selected/hover tint, info alert background | — |
| `brand-100` | `#d5ecea` | Soft borders, avatar background | — |
| `brand-200` | `#a9d8d3` | Disabled primary, hover border | — |
| `brand-500` | `#2a8a82` | Focus ring colour on inputs | — |
| `brand-600` | `#176b65` | **Primary**: buttons, links, active navigation, focus outline | 6.31:1 on white, 5.97:1 on canvas |
| `brand-700` | `#125652` | Primary hover, link text | 7.77:1 on brand-50 |
| `brand-800` | `#0e4340` | Dark headings on tint, public hero band | 8.98:1 on brand-100 |
| `leaf` | `#7cb69a` | Secondary decorative accent only (never text: 2.33:1) | — |
| `canvas` | `#f7f9f8` | Page background | — |
| `surface` | `#ffffff` | Panels, inputs, sidebar | — |
| `subtle` | `#f1f5f4` | Table header, hover row, secondary panels | — |
| `ink` | `#253238` | Main text | 13.19:1 on white |
| `muted` | **`#5f6e73`** (was `#69777c`) | Secondary text | 5.30:1 on white, 5.01:1 on canvas |
| `line` | `#e2e8e6` | Dividers and panel borders (decorative) | — |
| `line-strong` | `#7d8e93` | **Input and checkbox borders** | 3.41:1 on white (WCAG 1.4.11) |
| `success` / `success-ink` / `success-soft` | `#2e8b57` / `#1e6b43` / `#e8f5ee` | Completed, active, open now | ink 5.78:1 on soft |
| `warning` / `warning-ink` / `warning-soft` | `#d99a27` / `#8a5300` / `#fdf3e1` | Pending, due soon, shared record | ink 5.75:1 on soft |
| `danger` / `danger-ink` / `danger-soft` | `#d9534f` / `#b3261e` / `#fcebea` | Errors, overdue, destructive actions | ink 5.67:1 on soft |

Defects in the previous palette, fixed here:
- `muted` text on the canvas background was 4.38:1, below the 4.5:1 minimum of WCAG 1.4.3.
- Error messages used `#d9534f` text on white at 3.96:1. They now use `danger-ink`.
- "Open now" used `#2e8b57` text at 4.25:1. It now uses `success-ink`.
- Input borders were `#e2e8e6` at 1.24:1. They now use `line-strong`.

The base colours (`success`, `warning`, `danger`) are kept from the design guide for fills such as dots, solid destructive buttons and icons beside text. Text always uses the `-ink` shade.

## 3. Typography

| Role | Font | Size / line height | Weight |
|---|---|---|---|
| Page title (h1, app pages) | Bricolage Grotesque (`font-display`) | 24 px / 32 px (`text-2xl`) | 600 |
| Public hero and section titles | Bricolage Grotesque | existing home-page scale | 600–700 |
| Section / panel title (h2) | Inter | 15 px / 22 px (`text-[0.9375rem]`) | 600 |
| Body | Inter | 14 px / 20 px (`text-sm`) | 400 |
| Labels | Inter | 14 px | 500 |
| Meta, hints, table headers | Inter | 12 px / 16 px (`text-xs`) | 500 (table headers uppercase, tracking-wide) |
| Figures in the stat row | Inter, tabular numbers | 20 px | 600 |

- Both fonts are already loaded with `next/font/google` (self-hosted at build time, no runtime request to Google).
- The display font is used only for page titles and public marketing headings; everything in the working area is Inter.
- App page titles drop from 30 px to 24 px, so a dashboard is about tasks rather than a headline.

## 4. Spacing, layout, radii, shadows

- **Spacing scale:** Tailwind's 4 px scale. Panel padding is 20 px (`p-5`). The gap between panels is 24 px (`gap-6`). Form fields are 16 px apart.
- **Page gutter:** 16 px on mobile, 24 px from `sm`, 32 px from `lg`.
- **Content width:** max 1152 px (`max-w-6xl`) for app pages. Forms max 768 px (`max-w-3xl`).
- **Radii:** controls (buttons, inputs, nav items) 8 px (`rounded-lg`); panels and tables 12 px (`rounded-xl`); badges and avatars fully round.
- **Shadows:** panels have a 1 px border and no shadow. Shadow is used only for elements that float: dialogs, the mobile navigation drawer, the sticky public header after scrolling.
- **Layout grid:**
  - Detail pages use a main column plus a 1/3 side column from `lg`: content on the left; status, history and contact on the right.
  - Lists become a single column on mobile.

## 5. Navigation

**Signed-in areas (`AppShell`):**
- From `lg` (1024 px): a fixed 256 px left sidebar. It contains the logo, a **context block** (role, plus clinic name for staff), navigation links (16 px icon + label) and the account block (name, email, Account, Log out).
- Below `lg`: a top bar with the logo, the context and a **Menu** button. The button opens a slide-in navigation drawer built on the native `<dialog>` element, which gives Esc-to-close, focus containment and an inert background without an extra library. The drawer closes after navigation.
- The tablet breakpoint moves from `md` to `lg`: at 768 px a 256 px sidebar left only 512 px for tables.
- The active link uses a filled teal background with white text and `aria-current="page"`. Inactive links are ink text with a `subtle` hover.
- Navigation only lists what the role may use. **Server-side checks are unchanged and remain the real control.**

**Public pages:**
- A sticky header. On small screens every link stays reachable through a Menu drawer (previously "Clinic map" was hidden on mobile).

## 6. Components and controls

| Component | Rules |
|---|---|
| **Button** | Variants: primary (teal), secondary (teal tint), outline (border `line-strong`), ghost, danger. Sizes: `md` 40 px tall (default), `sm` 32 px. Optional leading icon. Every button label is a verb ("Book appointment", "Record vaccination"). |
| **Input / Select / Textarea** | 40 px tall, `line-strong` border, 8 px radius, teal focus ring. Error state uses a `danger` border, an `aria-invalid` attribute and an error message linked by `aria-describedby`. |
| **Field** | Label above the control, required marker `*` (plus "required" read by screen readers), hint below, error below in `danger-ink` with an icon. |
| **Panel (Card)** | White, 1 px `line` border, 12 px radius, 20 px padding. An optional header row holds the title and an action link. |
| **Stat row** | One compact row of 2–4 figures (label + number). Replaces the 30 px statistic cards. |
| **Badge / StatusBadge** | Small pill with **icon + text**. Status is never shown by colour alone (WCAG 1.4.1). |
| **Alert** | Icon + text, tinted background, `role="status"` (or `alert` for errors). |
| **EmptyState** | Icon, one-line title, optional explanation and one next action. |
| **ConfirmButton** (confirmation dialog) | Native `<dialog>` modal for destructive or sensitive actions (cancel appointment, withdraw consent, archive pet, suspend clinic or user, deactivate staff). The title names the object affected. The safe action has focus by default. The design guide (§13) requires confirmation for these actions. |
| **Tabs** | WAI-ARIA tabs pattern (`tablist`, `tab`, `tabpanel`, arrow-key navigation). Used for filtering a pet's health history. |
| **PetAvatar** | A round avatar with a species icon (dog, cat, bird, rabbit, paw for other) on a brand tint. It is decorative (`aria-hidden`), because the pet's name is always shown beside it. |
| **PetIdentity** | Avatar + name (h1) + "Species · breed · sex · age" line + key facts. Shared by the owner pet profile and the vet patient chart. |
| **Timeline** | A date-ordered list of record entries, each with a type icon, date, clinic and clinician. Used for health history and status history. |

## 7. Tables and lists

- Tables keep a header row on `subtle`, 12 px uppercase headers, 12 px vertical cell padding and row dividers.
- On narrow screens tables scroll horizontally inside their panel. Data tables are an accepted exception to WCAG 1.4.10 Reflow.
- The two lists used most on phones (owner appointments, clinic day agenda) switch to stacked rows instead.
- Every list has an empty state with a next action where one exists.

## 8. Icons

- **Lucide** (`lucide-react`, ISC licence). It is the only icon set. The existing hand-drawn SVGs (logo, home-page pets, valley map) are kept, because they are illustrations, not interface icons.
- Sizes: 16 px in buttons, links and badges; 20 px in panel headers and empty states. Stroke 2 px (the Lucide default).
- Icons placed next to text are `aria-hidden`. An icon-only button always has an `aria-label`.

## 9. Responsive rules (Tailwind default breakpoints, mobile-first)

| Width | Behaviour |
|---|---|
| < 640 px | One column. Page actions wrap below the title. Agenda and appointment lists are stacked rows. Forms use the full width. Touch targets are at least 40 px. |
| 640–1023 px (`sm`, `md`) | Two-column card grids. Forms use two-field rows. Top bar with navigation drawer. |
| ≥ 1024 px (`lg`) | Fixed sidebar. Detail pages use a main column plus a side column. |
| ≥ 1280 px (`xl`) | Wider form + preview splits (clinic profile, admin clinic). |

## 10. Accessibility decisions (WCAG 2.2 AA)

| Criterion | Decision |
|---|---|
| 1.4.1 Use of Color | Status badges, alerts and shared-record markers always carry text and an icon. |
| 1.4.3 Contrast (Minimum) | All text pairs at least 4.5:1 (section 2). The `muted` and error colours were corrected. |
| 1.4.10 Reflow | Single-column layouts at 320 px; only data tables scroll sideways. |
| 1.4.11 Non-text Contrast | Input borders 3.41:1; focus outline 6.31:1. |
| 2.4.7 Focus Visible | A global 2 px teal `:focus-visible` outline with a 2 px offset. |
| 2.4.11 Focus Not Obscured | The sticky header is short (64 px). The drawer and dialogs are modal, so focus never sits behind them. |
| 2.5.8 Target Size (Minimum) | Buttons and nav items 40 px; the smallest controls (small buttons, chips) are 32 px. |
| 3.2.3 Consistent Navigation | The same shell, order and labels in each role's area. |
| 3.3.2 Labels or Instructions | Every control has a visible label; required fields are marked; hints sit under the field. |
| 3.3.7 Redundant Entry | Forms keep entered values after a server validation error (existing behaviour, kept). |
| 3.3.8 Accessible Authentication | Email + password with paste allowed and a show-password control; no cognitive tests. |
| 4.1.3 Status Messages | Form results and loading text use `role="status"`/`aria-live`. |

## 11. Loading, empty, error and confirmation states

- **Loading:** inline text with `role="status"` for client-side fetches (time slots, AI, route). Submit buttons switch to a pending label and become disabled.
- **No route-level `loading.tsx`:** project testing found that streaming makes `notFound()` return HTTP 200 instead of 404, so route-level skeletons are deliberately not used.
- **Empty:** the `EmptyState` component on every list.
- **Error:** the existing `error.tsx` (no technical detail), field-level messages and form-level alerts.
- **Confirmation:** `ConfirmButton` (confirmation dialog) for the sensitive actions listed in section 6. Success messages use a success alert.

## Where each part lives (as implemented)

| Part | File |
|---|---|
| Tokens, dialog and drawer styles, reduced motion, print | `src/app/globals.css` |
| Button, Card, CardHeader, StatRow, DetailList, Badge, StatusBadge, Alert, Field, FieldGroup, Input, Select, Textarea, Table, EmptyState, PageHeader | `src/components/ui.tsx` |
| Confirmation dialog | `src/components/confirm-button.tsx` (`ConfirmButton`) |
| Tabs | `src/components/tabs.tsx` |
| App shell, sidebar, mobile drawer, nav links | `src/components/app-shell.tsx`, `mobile-nav.tsx`, `nav-link.tsx` |
| Pet header and avatar | `src/components/pet-identity.tsx` |
| Health history and vaccinations due | `src/components/health-history.tsx`, `src/lib/ui-dates.ts` |
| Clinic day agenda, owner appointment rows, date block, status timeline | `clinic-agenda.tsx`, `appointment-list.tsx`, `appointment-date.tsx`, `status-timeline.tsx` |
| Live examples with fictional data (development only) | `src/app/ui-preview/page.tsx` |
