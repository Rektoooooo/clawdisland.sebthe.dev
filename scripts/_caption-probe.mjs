// Scroll the story 1 wheel tick at a time and sample the caption lines' opacities every 30ms after each step change.
import { chromium } from "playwright-core";
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:5180/", { waitUntil: "networkidle" });
const top = await page.evaluate(() => document.getElementById("story-ch-1").getBoundingClientRect().top + scrollY);
await page.evaluate((y) => scrollTo(0, y), top);
await page.waitForTimeout(800);
const out = [];
for (let k = 0; k < 40; k++) {
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 90);
  for (let j = 0; j < 4; j++) {
    await page.waitForTimeout(40);
    out.push(await page.evaluate(() => [...document.querySelectorAll("#story-stage p.grid > span")].map((s) => `${s.className.includes("caption-out") ? "out" : "in"}:${(+getComputedStyle(s).opacity).toFixed(2)}:${s.innerText.slice(0, 18)}`).join(" | ")));
  }
}
const both = out.filter((l) => l.includes("|"));
const blanks = out.filter((l) => l.split(" | ").every((p) => +p.split(":")[1] < 0.15));
console.log(JSON.stringify({ samples: out.length, withTwoLines: both.length, nearBlank: blanks.length, examples: both.slice(0, 8) }, null, 1));
await browser.close();
