# ESIS Developers v2

БМТТ-ийн брэндэд нийцсэн, Боловсролын салбарын мэдээлэл солилцох HUB-ийн хөгжүүлэгчийн портал.
Successor to `developer-esis`; talks to `hubv2` (`hub.esis.edu.mn/svc/api/hub/v2`).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (Cache Components on)
```

| Route | What |
|---|---|
| `/` | Landing |
| `/apis`, `/apis/[slug]` | Catalog + API reference with sandbox |
| `/docs` | Quickstart (replaces the v1 PDF guides) |
| `/console` | Partner console (sample data) |
| `/status` | Service status (sample data) |
| `POST /api/sandbox/[slug]` | Sandbox responses in the HUB envelope |

- Brand tokens: `src/app/globals.css` (`@theme`) ⇄ `design/tokens.json` (Figma / Tokens Studio).
- Catalog seed: `src/lib/catalog.ts` → to be replaced by a cached read of `ESIS_HUB.HUB_API_LIST`.
- Figma file plan: `design/FIGMA.md`.

This repo uses Next.js 16.5 — read `node_modules/next/dist/docs/` before changing framework code (see `AGENTS.md`).
