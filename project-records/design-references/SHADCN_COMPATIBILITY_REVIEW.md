# shadcn/ui compatibility review

Reviewed 16 December 2026 against `package.json`, `package-lock.json`, `tsconfig.json`, `src/app/globals.css` and `src/components/`. Sources: REF-07, REF-08 and REF-09 in `UI_REFERENCE_REGISTER.md`. **No packages were installed during this review.** Section 1 records the state before the redesign; the only package added afterwards is `lucide-react` (section 4).

## 1. Current front-end dependencies

| Item | Installed | Notes |
|---|---|---|
| Next.js | 16.5.1 | App Router, Server Components, Server Actions |
| React / React DOM | 19.3.1 | |
| TypeScript | ^5 (strict) | Path alias `@/*` → `./src/*` |
| Tailwind CSS | 4.3.3 (`@tailwindcss/turbopack` 4.3.3) | CSS-first configuration via `@theme` in `globals.css`; no `tailwind.config.*` file |
| UI primitives | **none** | No Radix UI, Base UI, Headless UI or React Aria |
| Class helpers | **none** | A local `cx()` joins class names; no `clsx`, `tailwind-merge` or `class-variance-authority` |
| Icons | **none** (inline SVGs) | `lucide-react` not installed at review time; added in Phase 2 (section 4) |
| Animation | CSS keyframes in `globals.css` | No `tw-animate-css` |
| shadcn config | **none** | No `components.json` |
| Existing component kit | `src/components/ui.tsx` (Button, ButtonLink, Card, Badge, Alert, Field, Input, Select, Textarea, Table, EmptyState, PageHeader, StatCard), `form-bits.tsx`, `select.tsx` | |

## 2. Compatibility findings

| Question | Finding |
|---|---|
| Does shadcn/ui support this stack? | **Yes.** Components are "updated for Tailwind v4 and React 19" (REF-09), and the `@/` alias matches the CLI's default. |
| What would it add? | The CLI writes `components.json` and `src/lib/utils.ts` (`cn` = `clsx` + `tailwind-merge`). It installs `class-variance-authority`, `clsx`, `tailwind-merge` and `tw-animate-css`. Each interactive component adds its primitive package (Radix UI, e.g. `@radix-ui/react-dialog`), and components import `lucide-react`. |
| CSS conflict? | shadcn adds its own CSS variables (`--background`, `--primary`, … in OKLCH) and a theme block to `globals.css`. These would sit beside the project's `brand-*` tokens, and the two token systems would have to be reconciled. |
| Server Components? | Interactive shadcn components are client components ("use client"). That is compatible, but it adds client JavaScript where the current pages are mostly server-rendered. |
| Existing patterns at risk? | `src/components/select.tsx` fixes React 19's form-reset behaviour for native `<select>` elements. The shadcn `Select` (Radix) is a custom listbox that posts through a hidden input, so the reset behaviour, the E2E selectors (`selectOption`) and the server-action form flow would all need re-testing. |

**Conclusion: compatible.** The official CLI is not installed in this phase, for four reasons:

1. **The components the design needs are small.** Dialog and Sheet are covered by the native `<dialog>` element, which provides modality, Esc handling and inert background. Tabs is a ~60-line WAI-ARIA tabs component. Button, Card, Badge, Alert, Table, Input and Field already exist in `ui.tsx`. Skeleton is not used, because route-level loading UI breaks 404s in this app.
2. **Dependency footprint.** The CLI would add about 5 packages plus one Radix package per interactive component. The brief says "do not add unnecessary dependencies".
3. **Maintainability for the student.** Every component stays in one readable file the student can explain in the viva, with no generated `cn`/`cva` layer.
4. **Risk to working forms.** Native `<select>` and `<input type="date">` keep working with Server Actions, the existing E2E tests and mobile keyboards.

shadcn/ui is used as a **pattern reference**. The component names and props follow shadcn's vocabulary (`Button` `variant`/`size`, `Card`, `Badge`, `Alert`, `Tabs`, `Dialog`), so the kit can be swapped for official components later without renaming call sites.

## 3. Components reviewed

| shadcn component | Need in this app | Decision |
|---|---|---|
| Button | Yes | Already in `ui.tsx`. Adds `size` and icon support. |
| Card | Yes | Already in `ui.tsx`. Adds `CardHeader`. |
| Badge | Yes | Already in `ui.tsx`. Adds `StatusBadge` (icon + text). |
| Alert | Yes | Already in `ui.tsx`. Adds icons. |
| Table | Yes | Already in `ui.tsx`. |
| Input, Textarea, Field, Label | Yes | Already in `ui.tsx` (`Field`). Gets a stronger border. |
| Select | Yes | **Keep native `<select>`** (see risk above). |
| Dialog / Alert Dialog | Yes (confirmations) | `ConfirmButton` (confirmation dialog) on native `<dialog>`. |
| Sheet | Yes (mobile navigation) | `MobileNav` on native `<dialog>`. |
| Sidebar | Yes | Already in `AppShell`. Restyled, not replaced. |
| Tabs | Yes (health history filter) | Small local WAI-ARIA component. |
| Calendar / Date Picker | Possible | **Not adopted.** Would add `react-day-picker`; native `<input type="date">` is accessible and mobile-friendly. Day navigation uses links. |
| Dropdown Menu | No | Not needed (no overflow menus). |
| Tooltip | No | Icon-only controls use visible text or `aria-label`. |
| Skeleton | No | Route-level loading UI is avoided (404 issue); inline loading text is used. |
| Sonner / Toast | No | Inline `role="status"` alerts already confirm actions. |

## 4. Dependency proposed and added

| Package | Version | Licence | Why |
|---|---|---|---|
| `lucide-react` | 1.92.0 (`npm view`, 16 Dec 2026) | ISC (REF-12, npm metadata) | One consistent icon set (design priority 6). Tree-shakable; peer range includes React 19. It is also the icon set shadcn/ui uses, so a later move to shadcn needs no icon change. |

No other package is added.

## 5. Risks and alternatives

| Risk | Mitigation |
|---|---|
| Native `<dialog>` support | Supported by all current evergreen browsers. `showModal()` is called only from client components. |
| Hand-written Tabs may miss ARIA details | Follows the WAI-ARIA APG tabs pattern (roles, `aria-selected`, `aria-controls`, roving `tabIndex`, arrow keys). Checked with keyboard in the component gallery. |
| Later move to official shadcn/ui | Run `npx shadcn@latest init`, map `--primary` → `brand-600` etc. in `globals.css`, then add components one by one, re-running the E2E suite after each. Keep native `<select>` unless the form-reset behaviour is re-verified. |
