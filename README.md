# Clawd Island website

The landing page for [Clawd Island](https://github.com/Rektoooooo/clawd-island), a free, open-source macOS app: a
Dynamic Island for Claude Code around the MacBook camera. Live at **https://clawdisland.sebthe.dev**.

Built with Vite, React 19, TypeScript and Tailwind CSS v4. Fonts are Geist and Geist Mono (OFL), bundled through
Fontsource. The product shots are real captures of the app (`raw/`), trimmed and encoded by
`scripts/build-assets.mjs`.

## Run it

```bash
npm install
npm run dev
```

`npm run build` type-checks and writes a static site to `dist/`; `npm run preview` serves the build.

## Assets

`npm run assets` rebuilds `src/assets/shots/` (transparent island captures and onboarding crops as AVIF and WebP at
1x and 2x, plus `sizes.ts`) and the icons in `public/` from the renders in `raw/`.

## How it is put together

- `src/sections/`: one file per band of the page, in page order (see `src/App.tsx`).
- `src/components/`: layout primitives (`Section`, `Rail`, `Container`), type styles, nav, buttons, the `Shot`
  picture component, `Wallpaper` panels and the card row.
- `src/illustrations/`: `HeroStage` (the live island in the hero).
- `src/index.css`: design tokens (`@theme`) and the dot-grid and wallpaper utilities.

In development, `/?demo=<name>` shows one illustration alone (see `src/Demo.tsx`).

`node scripts/shot.mjs`, `scroll-shots.mjs` and `check.mjs` take screenshots and run checks with Playwright. Set
`PW_CHANNEL=chrome` to use the installed Google Chrome when no Playwright Chromium is cached.
