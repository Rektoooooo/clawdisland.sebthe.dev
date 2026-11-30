import type { CSSProperties } from "react";
import type { Glow } from "./island/metrics";

/** The island's mood light, as RGB triples: blue while working, coral when it asks, green when done. */
const RGB: Record<Exclude<Glow, "none">, string> = {
  blue: "10 132 255",
  coral: "217 119 87",
  green: "48 209 88",
  gray: "154 154 160",
};
/** How strong each colour shines (idle is a whisper). */
const STRENGTH: Record<Exclude<Glow, "none">, number> = { blue: 1, coral: 1, green: 0.9, gray: 0.28 };

/**
 * A soft radial light that crossfades between mood colours (opacity only, ~600ms). One layer per colour,
 * so no gradient is ever animated. Size and position come from `className`/`style`.
 */
export function MoodGlow({
  glow,
  className,
  style,
  alpha = 0.5,
  shape = "closest-side",
}: {
  glow: Glow;
  className?: string;
  style?: CSSProperties;
  alpha?: number;
  /** The gradient's shape, e.g. "ellipse 60% 70% at 50% 0%". */
  shape?: string;
}) {
  return (
    <div aria-hidden="true" className={`pointer-events-none ${className ?? ""}`} style={style}>
      {(Object.keys(RGB) as (keyof typeof RGB)[]).map((k) => (
        <div
          key={k}
          className="absolute inset-0 transition-opacity duration-[600ms] ease-out"
          style={{
            opacity: glow === k ? STRENGTH[k] : 0,
            background: `radial-gradient(${shape}, rgb(${RGB[k]} / ${alpha}) 0%, rgb(${RGB[k]} / ${alpha * 0.35}) 45%, transparent 100%)`,
          }}
        />
      ))}
    </div>
  );
}
