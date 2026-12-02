import { COLORS, booting, clawdPose } from "../components/led/mascot";

/**
 * The tab icon, alive: the app icon (as public/favicon.png frames it: the dark rounded body 80% of the
 * canvas) with Clawd's LEDs drawn live, so in the tab he lights up when the page loads, then blinks,
 * glances left and right and stretches, as in the app's idle mood. At tab size only the LEDs read, so
 * his sub-pixel breathing is left out and the icon is redrawn only when an LED changes.
 *
 * Chrome, Edge and Firefox follow a changed icon; Safari keeps the static PNG. With reduced motion the
 * static PNG stays too.
 */

/** In icon.png's 256-point grid: the body, and one LED (16) of the centred 7×4 sprite. */
const BODY = { at: 25, size: 206, radius: 47 };
const CELL = 16;
const SPRITE = { x: 128 - 3.5 * CELL, y: 128 - 2 * CELL };
const BOOT_DELAY = 0.25;
const TICK_MS = 50;

function svg(levels: number[][]): string {
  const cells: string[] = [];
  const glow: string[] = [];
  levels.forEach((row, r) =>
    row.forEach((level, c) => {
      const x = SPRITE.x + c * CELL;
      const y = SPRITE.y + r * CELL;
      if (level < 0) {
        cells.push(`<rect x="${x + 0.8}" y="${y + 0.8}" width="14.4" height="14.4" rx="2.4" fill="#000"/>`);
        return;
      }
      if (level === 0) return;
      // LedGrid's look: a 45% underlay for the glowing gaps, a rounded LED, a stable brightness jitter.
      const b = Math.min(1, level * (1 + 0.14 * (((r * 7 + c * 13) % 11) / 5 - 1)));
      glow.push(`<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}"/>`);
      cells.push(
        `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" fill-opacity="${(0.45 * b).toFixed(2)}"/>`,
        `<rect x="${x + 0.8}" y="${y + 0.8}" width="14.4" height="14.4" rx="2.9" fill-opacity="${b.toFixed(2)}"/>`,
      );
    }),
  );
  const body = `x="${BODY.at}" y="${BODY.at}" width="${BODY.size}" height="${BODY.size}" rx="${BODY.radius}"`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">` +
    `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#262322"/><stop offset="1" stop-color="#1b1918"/></linearGradient>` +
    `<filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>` +
    `<clipPath id="c"><rect ${body}/></clipPath></defs>` +
    `<rect ${body} fill="url(#g)"/>` +
    `<g clip-path="url(#c)" fill="${COLORS.coral}"><g filter="url(#b)" opacity="0.75">${glow.join("")}</g>${cells.join("")}</g>` +
    `</svg>`
  );
}

/** Starts the live tab icon; returns a function that stops it and puts the static icon back. */
export function startLiveFavicon(): () => void {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) return () => {};
  const still = { href: link.href, type: link.type };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const bootAt = performance.now() / 1000 + BOOT_DELAY;
  let timer = 0;
  let shown = "";

  const draw = () => {
    const t = performance.now() / 1000;
    const levels = booting(clawdPose("idle", t).levels, t - bootAt);
    const key = levels.join("|");
    if (key === shown) return;
    shown = key;
    link.type = "image/svg+xml";
    link.href = `data:image/svg+xml,${encodeURIComponent(svg(levels))}`;
  };
  const stop = () => {
    clearInterval(timer);
    timer = 0;
    if (!shown) return; // never drawn: the static icon is still in place
    shown = "";
    link.type = still.type;
    link.href = still.href;
  };
  const sync = () => {
    if (reduced.matches) stop();
    else if (!timer) {
      draw();
      timer = window.setInterval(draw, TICK_MS);
    }
  };

  sync();
  reduced.addEventListener("change", sync);
  return () => {
    reduced.removeEventListener("change", sync);
    stop();
  };
}
