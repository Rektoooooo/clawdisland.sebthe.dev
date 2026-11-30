// node scripts/_align.mjs <state> x y w h : finds the shift (device px) that best aligns our render to the capture in a region.
import sharp from "sharp";
import { chromium } from "playwright-core";
const [, , state, X, Y, W, H] = process.argv;
const b = await chromium.launch({ channel: process.env.PW_CHANNEL });
const p = await b.newPage({ viewport: { width: 700, height: 620 }, deviceScaleFactor: 2 });
const shot = async (opacity) => {
  await p.goto(`http://localhost:5180/?demo=compare&state=${state}&mode=normal&opacity=${opacity}`, {
    waitUntil: "networkidle",
  });
  await p.waitForTimeout(500);
  return sharp(await p.locator("#demo").screenshot())
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
};
const cap = await shot(0),
  ours = await shot(1);
await b.close();
const w = cap.info.width,
  ch = cap.info.channels;
const px = (o, x, y) => o.data[(y * w + x) * ch];
let best = null;
for (let dy = -6; dy <= 6; dy++)
  for (let dx = -6; dx <= 6; dx++) {
    let s = 0;
    for (let y = +Y; y < +Y + +H; y++)
      for (let x = +X; x < +X + +W; x++) s += Math.abs(px(cap, x, y) - px(ours, x + dx, y + dy));
    if (!best || s < best.s) best = { s, dx, dy };
  }
let base = 0;
for (let y = +Y; y < +Y + +H; y++) for (let x = +X; x < +X + +W; x++) base += Math.abs(px(cap, x, y) - px(ours, x, y));
console.log(
  state,
  "best shift of ours (device px, ours sampled at +dx,+dy → ours is displaced by that):",
  best,
  "unshifted error",
  base,
);
