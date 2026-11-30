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

`npm run assets` rebuilds the icons (`public/`, `src/assets/icon.png`) from `raw/appicon-1024.png`. `raw/` also holds
the 2x captures of the app that the island mocks are drawn from.

## How it is put together

- `src/sections/`: one file per band of the page, in page order (see `src/App.tsx`). `Story.tsx` is the pinned
  scroll story (its chapters live in `storyData.ts`).
- `src/components/`: layout primitives (`Section`, `Rail`, `Container`), type styles, nav, buttons and the LED
  `Clawd` (`components/led`).
- `src/illustrations/`: `MacBook` (the screen frame, shared by the hero and the story), `MoodGlow`, `HeroStage` (the
  hero's boot-and-loop story) and `island/`, the live island: `Island.tsx` (the engine), `spring.ts` (a rAF spring
  solver that writes the clip-path straight to the DOM), `parts.tsx` (the bodies, drawn in points like the app),
  `metrics.ts` and `timeline.ts`.
- `src/index.css`: design tokens (`@theme`) and the island's keyframes.

Test hooks (screenshots): `/?t=<ms>` freezes the hero at a moment of its timeline (300 the camera alone, 1150 the boot,
2400 asleep, 3000 the prompt being typed, 4600 thinking, 6600 writing, 9200 the permission with the pointer on Allow,
11900 done, 14000 the completion card, 19500 asleep again); `/?chapter=<1-5>&step=<n>` freezes a story step. In
development, `/?demo=<name>` shows one illustration alone (see `src/Demo.tsx`), and
`/?demo=compare&state=<permission|completion|question|plan|switcher|working|question-pill|done|idle>` lays the app's own
capture (`raw/`) over our island with a difference blend, to prove the island is 1:1 (`scripts/_align.mjs`,
`_pair.mjs`, `_zoom.mjs` and `_stack.mjs` are the helpers used to measure and look at the overlays; `shot.mjs --dpr=2`).

`node scripts/shot.mjs`, `scroll-shots.mjs` and `check.mjs` take screenshots and run checks with Playwright. Set
`PW_CHANNEL=chrome` to use the installed Google Chrome when no Playwright Chromium is cached.
