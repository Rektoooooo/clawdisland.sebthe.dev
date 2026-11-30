// Usage: node scripts/noise.mjs
// Writes src/assets/noise.png: a 128x128 greyscale noise tile (opaque mid-grey noise) that the hero backdrop
// lays over its gradients at a few percent opacity so they don't band. Static; run it once.
import sharp from "sharp";

const SIZE = 128;
const data = Buffer.alloc(SIZE * SIZE);
let seed = 7;
const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
for (let i = 0; i < data.length; i++) data[i] = Math.round(rand() * 255);

await sharp(data, { raw: { width: SIZE, height: SIZE, channels: 1 } })
  .png({ compressionLevel: 9 })
  .toFile("src/assets/noise.png");
console.log("wrote src/assets/noise.png");
