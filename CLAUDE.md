# clawdisland.sebthe.dev

Marketing site for Clawd Island, a macOS app that shows Claude Code status around the MacBook camera. Live at https://clawdisland.sebthe.dev. The app's source is a separate private repo (`~/Developer/ClawdIsland`); this repo is public.

## Build / run / test
- `npm install`, then `npm run dev` (Vite, http://localhost:5173/).
- `npm run build` runs `tsc -b && vite build` into `dist/` (git-ignored). `npm run preview` serves it on 4173.
- `npm run typecheck`, `npm run format:check` (Prettier on `src` and `scripts`), `npm run format` to fix.
- `npm run assets` rebuilds the favicon, touch icon and `src/assets/icon.png` from `raw/appicon-1024.png`.
- Before calling a change done: `npm run build` and `npm run format:check`; for page changes also `node scripts/check.mjs [url]` against a running dev or preview server (4 widths: console errors, overflow, broken anchors and images, off-site requests, pending legal facts; it exits non-zero on pending facts). Set `PW_CHANNEL=chrome` if no Playwright Chromium is cached.
- Screenshots: `scripts/shot.mjs`, `scripts/scroll-shots.mjs`. `/?t=<ms>`, `/?chapter=<n>&step=<n>` and `/?demo=<name>` freeze animations for captures (see README).

## Stack and skills
Vite 8, React 19, TypeScript 7, Tailwind CSS 4 (`@tailwindcss/vite`), Geist via Fontsource, lucide-react; playwright-core and sharp in `scripts/` only. Page bands in `src/sections/`, shared pieces in `src/components/`, the live island in `src/illustrations/island/`, tokens in `src/index.css`, legal text in `src/legal/`, seller facts in `src/lib/legal.ts`, prices and download links in `src/lib/product.ts`.
Skills: `frontend-design`, `vercel-react-best-practices`, `web-design-guidelines`, `visual-verify`; `seo` and the `seo-*` skills for marketing work.

## Deploy
`.github/workflows/deploy.yml` runs on every push to `main` (and `workflow_dispatch`): `npm ci`, `npm run build` on Node 22, then publishes `dist/` to GitHub Pages. Pushing to `main` deploys the live site, so get the owner's OK first. `public/appcast.xml` is the app's Sparkle feed (the app's `SUFeedURL`); the app's release tooling commits a new one per version, and pushing it ships an update to every installed copy. Its enclosures point at the `clawd-island-releases` repo, so no DMG or zip lives here.

## Gotchas
- Never hand-edit `public/appcast.xml`: it is release-tool output with EdDSA signatures, and the changelog page and the Download button's version are built from it.
- Never type release notes into `changelog/index.html`: `vite.config.ts` fills its `<!--changelog-->` placeholder from the appcast at build time, and only warns if the feed is unreadable, so check the built `/changelog/` page.
- Product shots use the real captures in `raw/`, never stand-ins; the island mocks match them 1:1. Compare with `/?demo=compare&state=<name>` in dev.
- A new top-level page needs its folder with `index.html` and an entry in `PAGES` in `vite.config.ts`, or GitHub Pages won't serve it.
- Legal facts: wrap a missing one in `pending()` in `src/lib/legal.ts` (`check.mjs` fails until none is left), and bump `LEGAL.updated` whenever legal text changes.
- The privacy page promises no third-party requests and `check.mjs` flags any: no external scripts, fonts or embeds.
- `scripts/og-image.mjs` and `scripts/noise.mjs` overwrite `public/og-image.jpg` and `src/assets/noise.png`; keep the OG image under 300 KB.
