// node scripts/_pair.mjs <state> out x y w h k : capture (top) and ours (bottom), zoomed
import sharp from "sharp";
import { chromium } from "playwright-core";
const [, , state, out, X, Y, W, H, K] = process.argv;
const b = await chromium.launch({ channel: process.env.PW_CHANNEL });
const p = await b.newPage({ viewport: { width: 700, height: 620 }, deviceScaleFactor: 2 });
const shot = async (opacity) => {
  await p.goto(`http://localhost:5180/?demo=compare&state=${state}&mode=normal&opacity=${opacity}`, {
    waitUntil: "networkidle",
  });
  await p.waitForTimeout(500);
  return sharp(await p.locator("#demo").screenshot())
    .extract({ left: +X, top: +Y, width: +W, height: +H })
    .resize(+W * +K, +H * +K, { kernel: "nearest" })
    .toBuffer();
};
const a = await shot(0),
  c = await shot(1);
await b.close();
await sharp({ create: { width: +W * +K, height: +H * +K * 2 + 6, channels: 3, background: "#f0f" } })
  .composite([
    { input: a, top: 0, left: 0 },
    { input: c, top: +H * +K + 6, left: 0 },
  ])
  .png()
  .toFile(`/private/tmp/claude-501/cmp/${out}.png`);
