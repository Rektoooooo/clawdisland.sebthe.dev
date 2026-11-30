// Usage: node scripts/build-assets.mjs
// Turns the app icon in raw/ into the web icons (favicon, touch icon, the logo in src/assets).
import sharp from "sharp";
import { mkdirSync } from "node:fs";

mkdirSync("src/assets", { recursive: true });
mkdirSync("public", { recursive: true });
await sharp("raw/appicon-1024.png").resize(64, 64).png().toFile("public/favicon.png");
await sharp("raw/appicon-1024.png").resize(180, 180).png().toFile("public/apple-touch-icon.png");
await sharp("raw/appicon-1024.png").resize(256, 256).png().toFile("src/assets/icon.png");
console.log("icons written");
