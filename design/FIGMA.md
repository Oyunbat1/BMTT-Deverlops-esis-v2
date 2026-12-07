# ESIS Developers v2 — Figma file plan

The coded pages are the design source today. Once the Figma connector is
connected in Claude, this is the file to build (or to pull back into code).

## 1. Setup
1. Install **Tokens Studio** plugin → *Load from file* → `design/tokens.json`
   → *Create Variables* (collections: `color`, `radius`, `space`; text styles from `typography`).
2. Fonts: **Inter** (400/500/600/700/800) and **JetBrains Mono** (400/500). Both include Cyrillic Ө/Ү.
3. Logos: `public/brand/*.png` (mark, horizontal, white). Follow Brand Book §04:
   clear space = width of the "T"; min size 60px (mark) / 160px (horizontal).

## 2. Pages in the file
| Page | Frames (1440 desktop + 390 mobile) |
|---|---|
| 🎨 Foundations | Colors, gradients, type scale, radius, spacing, icon set (10 domain icons, 24px grid, 1.75 stroke) |
| 🧩 Components | Header, Footer, Button (primary / ghost / light), MethodBadge (GET/POST/PUT/DELETE), AccessBadge (open/grant/restricted), Card, CodeTabs, TryIt panel, KPI tile, UsageChart, Status row, PageHero |
| 🏠 Landing | Hero + stats bar, 3-step flow, Domain grid, DX features, CTA band |
| 📚 Catalog | Sidebar filters, search + access segmented control, API list, empty state |
| 📄 API detail | Endpoint bar, Auth, Params table, Code samples, Response, Codes, sticky Try-it |
| 🖥 Console | KPI row, usage chart, token card, granted APIs, access requests, support tickets |
| 📘 Docs, 🚦 Status, 404 | as built |
| 🔁 Flows | Access-request flow: Catalog → Request → Admin decision → Token active |

## 3. Brand rules applied
- Navy `#1A3675` is the primary; Royal `#2456C9` for actions; Sky only on dark surfaces.
- Gold is accent-only (eyebrow dots, CTA rule, sandbox chip, warnings) — stays under ~10%.
- Dark sections use the Navy→Royal gradient + the dot grid taken from the mark's circuit ring.
- Never recolor, rotate, shadow or outline the logo (Brand Book §05 don'ts).
