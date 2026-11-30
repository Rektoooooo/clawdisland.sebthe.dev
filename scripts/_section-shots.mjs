// Dev aid: viewport screenshots of the hero, story chapters and closing at one width.
// Usage: PW_CHANNEL=chrome node scripts/_section-shots.mjs <outDir> <width> <height> [base=http://localhost:5180/]
import { chromium } from "playwright-core";
const [dir, w, h, base = "http://localhost:5180/"] = process.argv.slice(2);
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2, isMobile: +w < 768 });
const shot = async (url, name, scrollTo) => {
  await page.goto(base + url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  if (scrollTo) await page.evaluate(scrollTo);
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${dir}/${name}.png` });
};
const mid = (id) => `(() => { const el = document.getElementById("${id}"); const r = el.getBoundingClientRect(); window.scrollTo(0, r.top + scrollY + r.height / 2 - innerHeight / 2); })()`;
await shot("?t=9200", `hero-permission-${w}`);
await shot("?t=5600", `hero-writing-${w}`);
for (const [c, s] of [[1, 3], [2, 1], [3, 2], [4, 1]]) await shot(`?chapter=${c}&step=${s}`, `story-ch${c}-${w}`, mid(`story-ch-${c}`));
await shot("?closing=5200", `closing-${w}`, `document.getElementById("closing").scrollIntoView()`);
await browser.close();
console.log("ok");
