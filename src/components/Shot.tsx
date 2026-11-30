import { SHOT_SIZES } from "../assets/shots/sizes";
import { cx } from "./layout";

const files = import.meta.glob("../assets/shots/*.{webp,avif}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;
const url = (name: string, suffix: string, ext: string) => files[`../assets/shots/${name}${suffix}.${ext}`];

export type ShotName = keyof typeof SHOT_SIZES;

/**
 * A capture of the real app: AVIF with a WebP fallback at 1x and 2x, with explicit width and height
 * (CSS px = 2x pixel size / 2) so nothing shifts while it loads. Island captures are transparent.
 */
export function Shot({
  name,
  alt,
  className,
  eager,
  width,
}: {
  name: ShotName;
  alt: string;
  className?: string;
  eager?: boolean;
  /** Fixed CSS width; the height follows. Defaults to the capture's natural size. */
  width?: number;
}) {
  const { width: w, height: h } = SHOT_SIZES[name];
  const rw = width ?? w;
  const rh = Math.round((h * rw) / w);
  const set = (ext: string) => `${url(name, "", ext)} 1x, ${url(name, "@2x", ext)} 2x`;
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} />
      <source type="image/webp" srcSet={set("webp")} />
      <img
        src={url(name, "@2x", "webp")}
        alt={alt}
        width={rw}
        height={rh}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        className={cx("select-none", className)}
      />
    </picture>
  );
}
