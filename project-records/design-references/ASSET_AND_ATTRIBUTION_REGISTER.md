# Asset and attribution register

Every external visual asset, font, icon set or data source shown in the user interface, with its licence and attribution duty. It also records the line between **inspiration** (ideas from looking at other products) and **asset reuse** (copying files or code).

## 1. Assets used in the application

| Asset | Where | Source | Author / owner | Licence | Attribution required | How it is met |
|---|---|---|---|---|---|---|
| Inter (font) | All body text | Google Fonts via `next/font/google` (self-hosted at build) | Rasmus Andersson | SIL Open Font License 1.1 | No visible credit needed; licence travels with the font files | Recorded here |
| Bricolage Grotesque (font) | Page titles, public headings | Google Fonts via `next/font/google` | Mathieu Triay | SIL Open Font License 1.1 | As above | Recorded here |
| Lucide icons (`lucide-react`) | Interface icons | npm `lucide-react` | Lucide contributors (fork of Feather by Cole Bemis) | ISC | Keep the licence notice in the distributed package (npm does this) | Recorded here |
| OpenStreetMap tiles and road data | Clinic map, route finder, `public/valley-roads.svg`, `data/road-graph.json` | openstreetmap.org | OpenStreetMap contributors | ODbL 1.0 (data); tile usage policy | **Yes**: "© OpenStreetMap contributors" | Shown under every map, in the footer and on the home map |
| Leaflet | Map rendering | npm `leaflet`, `react-leaflet` | Volodymyr Agafonkin and contributors | BSD-2-Clause | Leaflet attribution prefix | Leaflet's default attribution control is kept |
| Leaflet marker images | `public/leaflet/` | Leaflet distribution | Leaflet | BSD-2-Clause | — | — |
| Logo mark (pin with paw) | Header, sidebar, favicon area | Drawn for this project (`components/public-header.tsx`) | Project developer | Project's own | — | — |
| Pet illustrations (dog, cat, rabbit, parakeet) | Home page | Drawn for this project (`components/home/pets.tsx`) | Project developer | Project's own | — | — |

No stock photographs, commercial screenshots or third-party illustrations are used. The screenshots in `screenshots/` show **this application only**.

## 2. Inspiration versus reuse

| Reference | Used as | Copied assets? |
|---|---|---|
| Digitail (REF-01, REF-02) | **Design inspiration** and **adapted interaction patterns**: owner dashboard order, Health Card idea (pet identity + tabs), SOAP grouping, numbered booking steps, "pending until confirmed" wording | **None.** Its colours (dark teal and lime), DM Sans font, logo, illustrations, screenshots and wording are not used. |
| Vetspire (REF-03, REF-04) | **Adapted patterns**: one-view patient summary; history filterable by type | **None.** |
| Provet (REF-05, REF-06) | **Adapted patterns**: day schedule showing reason and clinician; central oversight kept separate from clinic work | **None.** |
| shadcn/ui (REF-07–09) | **Pattern reference** for component naming and props | **No code copied.** Components are written for this project. |
| Tailwind CSS (REF-10) | Framework already in the project (MIT) | — |
| WCAG 2.2 (REF-13, REF-14) | Accessibility criteria | — |

## 3. Original design work for this project

- Colour tokens, including the WCAG fixes (`muted`, `-ink` status shades, `line-strong`), are based on the project's design guide.
- The "calm clinical" visual direction, the panel/stat-row/timeline system and the species avatars.
- `ConfirmButton` (confirmation dialog), `MobileNav` and `Tabs` built on native HTML elements.
- The day-agenda layout and the SOAP-grouped consultation form, built from the project's own data fields.
- The logo mark and home-page illustrations (earlier work).

## 4. Checks before adding any new asset

1. Confirm the licence on the asset's own page and record it here.
2. Never use screenshots, logos or images from commercial veterinary products.
3. Fonts must be self-hosted through `next/font` (no runtime third-party requests).
