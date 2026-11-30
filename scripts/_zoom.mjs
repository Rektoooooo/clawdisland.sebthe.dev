import sharp from "sharp";
const [, , name, x, y, w, h, k = "3", boost = "1"] = process.argv;
let img = sharp(`/private/tmp/claude-501/cmp/${name}.png`)
  .extract({ left: +x, top: +y, width: +w, height: +h })
  .resize(+w * +k, +h * +k, { kernel: "nearest" });
if (+boost !== 1) img = img.linear(+boost, 0);
await img.toFile(`/private/tmp/claude-501/cmp/z-${name}.png`);
