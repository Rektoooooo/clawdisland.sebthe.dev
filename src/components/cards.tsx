import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Caption } from "./typography";
import { Reveal } from "./Reveal";
import { cx } from "./layout";

/**
 * Lays the illustration out `width` px wide and scales it down to fit narrower boxes, so a card shows
 * the same composition at every breakpoint instead of cropping it. Below `minScale` it stops
 * shrinking and lets the edges crop instead.
 */
export function FitArt({ width, minScale = 0.4, children }: { width: number; minScale?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setBox({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = box ? Math.min(1, Math.max(minScale, box.w / width)) : 1;
  return (
    <div ref={ref} className="absolute inset-0">
      <div
        className="absolute top-0 left-0 flex origin-top-left items-center justify-center"
        style={
          box && scale < 1
            ? { width: box.w / scale, height: box.h / scale, transform: `scale(${scale})` }
            : { right: 0, bottom: 0 }
        }
      >
        {children}
      </div>
    </div>
  );
}

/** Wallpaper art box + caption. In a row it snaps horizontally below `lg` and becomes a grid above. */
export function FeatureCard({
  title,
  children,
  art,
  artWidth = 700,
  artMinScale,
  artClassName,
  height = "h-56 sm:h-60 lg:h-64",
  index = 0,
}: {
  title: string;
  children: ReactNode;
  art: ReactNode;
  /** Width the illustration was designed for; narrower boxes scale it down. */
  artWidth?: number;
  artMinScale?: number;
  artClassName?: string;
  height?: string;
  /** Position in its row, for the staggered entrance. */
  index?: number;
}) {
  return (
    <Reveal
      delay={index * 90}
      threshold={0}
      className="w-[min(24rem,calc(100vw-3rem))] shrink-0 snap-start sm:w-[26rem] lg:w-auto"
    >
      <div className="overflow-hidden rounded-3xl border border-white/8 bg-surface shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]">
        <div className={cx("pointer-events-none relative w-full wallpaper select-none", height, artClassName)}>
          <FitArt width={artWidth} minScale={artMinScale}>
            {art}
          </FitArt>
        </div>
        <Caption title={title}>{children}</Caption>
      </div>
    </Reveal>
  );
}

/** The horizontally scrolling (mobile) / gridded (desktop) row that holds FeatureCards. */
export function CardRow({ cols = 3, children }: { cols?: 3 | 4; children: ReactNode }) {
  return (
    <div className="scrollbar-none snap-x snap-mandatory scroll-pl-5 overflow-x-auto scroll-smooth md:scroll-pl-10 xl:scroll-pl-12">
      <div
        className={cx(
          "flex gap-4 pl-5 md:gap-6 md:pl-10 lg:grid lg:px-10 xl:px-12",
          cols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2 xl:grid-cols-4",
          // trailing space so the last card can snap fully into view on mobile
          "after:block after:w-px after:shrink-0 lg:after:hidden",
        )}
      >
        {children}
      </div>
    </div>
  );
}
