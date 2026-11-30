import sharp from "sharp";
const [, , out, x, y, w, h, k, ...names] = process.argv;
const tiles = await Promise.all(
  names.map((n) =>
    sharp(`/private/tmp/claude-501/cmp/${n}.png`)
      .extract({ left: +x, top: +y, width: +w, height: +h })
      .resize(+w * +k, +h * +k, { kernel: "nearest" })
      .toBuffer(),
  ),
);
await sharp({
  create: { width: +w * +k, height: +h * +k * names.length + 4 * (names.length - 1), channels: 3, background: "#333" },
})
  .composite(tiles.map((input, i) => ({ input, top: i * (+h * +k + 4), left: 0 })))
  .png()
  .toFile(`/private/tmp/claude-501/cmp/${out}.png`);
