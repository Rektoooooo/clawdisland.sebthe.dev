// Usage: PW_CHANNEL=chrome node scripts/og-image.mjs [baseUrl=http://localhost:4173]
// Shoots the hero card (`?demo=og`, frozen on the permission frame) at 1200x630, 2x, and writes the
// link-preview image to public/og-image.jpg (2400x1260, JPEG q82, under 300 KB). Serve the site first
// (`npm run dev` or `npm run preview`).
import { chromium } from "playwright-core";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:4173";
const PERMISSION_FRAME_MS = 6300;
const MAX_BYTES = 300 * 1024;

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(`${base}/?demo=og&t=${PERMISSION_FRAME_MS}`, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1200);
const png = await page.locator("#demo").screenshot({ type: "png" });
await browser.close();

let quality = 82;
let jpeg = await sharp(png).jpeg({ quality, mozjpeg: true, chromaSubsampling: "4:4:4" }).toBuffer();
// Keep to q82 unless the file is too big for chat apps' limits; then step down.
while (jpeg.length > MAX_BYTES && quality > 60) {
  quality -= 4;
  jpeg = await sharp(png).jpeg({ quality, mozjpeg: true, chromaSubsampling: "4:2:0" }).toBuffer();
}
await sharp(jpeg).toFile("public/og-image.jpg");
const meta = await sharp(jpeg).metadata();
console.log(
  JSON.stringify({
    out: "public/og-image.jpg",
    width: meta.width,
    height: meta.height,
    quality,
    kb: Math.round(jpeg.length / 1024),
    errors,
  }),
);
