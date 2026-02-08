# EntArchBot Portal (Design System)

Replacement for the original `portal/` app, built with the **EntArch Portal** design system (Vibrant & Block-based).

## Design System

- **Source:** `design-system/entarch-portal/MASTER.md` (and page overrides in `design-system/entarch-portal/pages/`)
- **Palette:** Dark background (`#0F172A`), CTA green (`#22C55E`), Space Grotesk + DM Sans
- **Style:** Block layout, 200–300ms transitions, high contrast, no emoji icons (Lucide only)

## Setup

```bash
cp .env.example .env
# Edit .env with Auth0 and API values

npm install
npm run dev
```

Runs at http://localhost:3000.

## Scripts

- `npm run dev` — Vite dev server
- `npm run build` — TypeScript + Vite build
- `npm run preview` — Preview production build
- `npm run lint` — ESLint

## Structure

Same feature set as `portal/`: Dashboard, Integrations, Bot, Usage, Settings, Login (Auth0). All UI uses design-system tokens (`bg-background`, `bg-cta`, `text-text-muted`, etc.) and follows the pre-delivery checklist (cursor-pointer, focus states, reduced-motion).
