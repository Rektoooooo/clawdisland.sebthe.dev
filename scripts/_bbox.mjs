import sharp from "sharp";
for (const n of [
  "permission",
  "completion",
  "question",
  "plan",
  "switcher",
  "collapsed-working",
  "collapsed-question",
  "collapsed-done",
  "collapsed-idle",
]) {
  const { data, info } = await sharp(`raw/${n}.png`).raw().toBuffer({ resolveWithObject: true });
  let x0 = 1e9,
    x1 = -1,
    y0 = 1e9,
    y1 = -1;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      const a = data[(y * info.width + x) * 4 + 3];
      if (a >= 250) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  console.log(n, "x", x0 / 2, (x1 + 1) / 2, "y", y0 / 2, (y1 + 1) / 2, "w", (x1 + 1 - x0) / 2, "h", (y1 + 1 - y0) / 2);
}
