import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { cx } from "../../components/layout";
import { usePrefersReducedMotion } from "../../lib/motion";

/** Tile colours as RGB triples: each stage carries a faint tint of its tile's colour at the top. */
const TINT = {
  blue: "10 132 255",
  coral: "217 119 87",
  green: "48 209 88",
  purple: "128 72 226",
  gray: "154 154 160",
  orange: "255 159 10",
} as const;
export type Tint = keyof typeof TINT;
export const tintRgb = (t: Tint) => TINT[t];

/**
 * What every scene needs: whether its stage is on screen (it plays only then), whether motion is
 * reduced (it then shows one still frame), and the stage's width, to fit a scene drawn in points.
 */
export function useScene() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [width, setWidth] = useState(0);
  const reduced = usePrefersReducedMotion();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "60px" });
    io.observe(el);
    return () => (ro.disconnect(), io.disconnect());
  }, []);
  return { ref, on, reduced, width };
}

/** The scale that fits a scene `design` points wide into `width` px, within [min, max]. */
export const fit = (width: number, design: number, max = 1.5, min = 0.6) =>
  Math.min(max, Math.max(min, width / design));

/** The live part of a tile: a dark inset with a faint tint of the tile's colour at its top. */
export function Stage({
  tint,
  stageRef,
  className,
  style,
  decorative = true,
  children,
}: {
  tint: Tint;
  stageRef: RefObject<HTMLDivElement | null>;
  className?: string;
  style?: CSSProperties;
  /** Hidden from assistive tech (all but a stage that holds controls). */
  decorative?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      ref={stageRef}
      aria-hidden={decorative || undefined}
      className={cx("relative h-[196px] overflow-hidden rounded-xl sm:h-[204px] xl:h-[212px]", className)}
      style={{
        background: `radial-gradient(120% 85% at 50% -12%, rgb(${TINT[tint]} / 0.17), transparent 64%), #08080b`,
        boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.06)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** A tile: the stage on top, then a title and one muted line. Only the border brightens on hover. */
export function Tile({
  title,
  text,
  stage,
  extra,
}: {
  title: string;
  text: string;
  stage: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <div className="flex h-full w-full flex-col rounded-2xl border border-white/8 bg-surface p-2.5 transition-colors duration-200 hover:border-white/18">
      {stage}
      <div className="px-3 pt-4 pb-3 md:px-3.5">
        <h3 className="font-display text-base font-medium text-ink">{title}</h3>
        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{text}</p>
        {extra}
      </div>
    </div>
  );
}

/** A small two-option switch whose thumb slides: shows which of two looks is on. */
export function Segmented({ options, index }: { options: [string, string]; index: 0 | 1 }) {
  return (
    <div
      className="relative grid grid-cols-2 rounded-full bg-white/[0.07] p-[3px] text-[11.5px] font-medium ring-1 ring-white/10 backdrop-blur-md"
      style={{ width: 188 }}
    >
      <span
        className="absolute inset-y-[3px] left-[3px] w-[calc(50%-3px)] rounded-full bg-white/[0.16] shadow-[0_1px_3px_rgb(0_0_0/0.4)] transition-transform duration-500 ease-out-soft"
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {options.map((o, i) => (
        <span
          key={o}
          className={cx(
            "relative z-10 py-1 text-center transition-colors duration-300",
            i === index ? "text-ink" : "text-white/50",
          )}
        >
          {o}
        </span>
      ))}
    </div>
  );
}
