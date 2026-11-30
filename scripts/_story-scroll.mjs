// Usage: PW_CHANNEL=chrome node story-scroll.mjs <outDir> [width=1440] [height=900] [px=60] [ms=40]
// Run from the site repo (needs its node_modules). Scrolls through the story like a wheel, sampling every
// step: the island's wing/layer opacities, the caption, and a stage screenshot every few steps. Reports
// steps where the compact island is shown with invisible wings, and big frame-to-frame brightness jumps.
import { chromium } from "playwright-core";
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

const [dir, w = "1440", h = "900", px = "60", ms = "40"] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
await page.goto("http://localhost:5180/", { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
const top = await page.evaluate(() => document.getElementById("story").getBoundingClientRect().top + scrollY);
const bottom = await page.evaluate(() => {
  const r = document.getElementById("story").getBoundingClientRect();
  return r.bottom + scrollY;
});
await page.evaluate((y) => scrollTo(0, y), top - 200);
await page.waitForTimeout(800);

const rows = [];
let prevLum = null;
let i = 0;
for (let y = top - 200; y < bottom - +h / 2; y += +px, i++) {
  await page.mouse.move(+w / 2, +h / 2);
  await page.mouse.wheel(0, +px);
  await page.waitForTimeout(+ms);
  const s = await page.evaluate(() => {
    const isl = document.querySelector("#story-stage [data-island]");
    const op = [...(isl?.querySelectorAll("[style*='opacity']") ?? [])].map((el) => +getComputedStyle(el).opacity);
    const cap = document.querySelector("#story-stage [data-caption]")?.textContent ?? document.querySelector("#story-stage")?.innerText.split("\n").slice(-1)[0];
    return { y: scrollY, op, cap };
  });
  let lum = null;
  if (i % 3 === 0) {
    const stage = page.locator("#story-stage");
    const png = await stage.screenshot();
    const { channels } = await sharp(png).stats();
    lum = (channels[0].mean + channels[1].mean + channels[2].mean) / 3;
    if (i % 12 === 0) writeFileSync(`${dir}/f${String(i).padStart(3, "0")}.png`, png);
    if (prevLum !== null && Math.abs(lum - prevLum) > 12) writeFileSync(`${dir}/jump${String(i).padStart(3, "0")}.png`, png);
  }
  rows.push({ i, ...s, lum: lum && +lum.toFixed(1), dLum: lum !== null && prevLum !== null ? +(lum - prevLum).toFixed(1) : null });
  if (lum !== null) prevLum = lum;
}
writeFileSync(`${dir}/rows.json`, JSON.stringify(rows, null, 1));
const jumps = rows.filter((r) => r.dLum !== null && Math.abs(r.dLum) > 12);
console.log(JSON.stringify({ samples: rows.length, jumps: jumps.map((r) => [r.i, r.y, r.dLum, r.cap]), errors }, null, 1));
await browser.close();
