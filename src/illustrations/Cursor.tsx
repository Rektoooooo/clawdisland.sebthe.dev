import { useLayoutEffect, useState } from "react";
import { MOVE_MS } from "./island/timeline";
import type { StageGeometry } from "./MacBook";

/** Offset of `el` inside `root`, by layout offsets: transforms (the popup's scale-in, the island's scale) don't count. */
export function offsetIn(root: HTMLElement, el: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let n: HTMLElement | null = el; n && n !== root; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y };
}

/**
 * The macOS arrow, 20×24 with its tip 2px in. It glides to the Allow button on an eased curve, rests
 * on it and presses, a soft ring spreading from the press. Its target is measured from the real button.
 */
export function Cursor({
  geo,
  at,
  on,
  down,
  presses,
  instant,
}: {
  geo: StageGeometry;
  at: "rest" | "allow";
  on: boolean;
  down: boolean;
  presses: number;
  instant: boolean;
}) {
  const [pos, setPos] = useState({ x: geo.w * 0.72, y: geo.h * 0.8 });
  useLayoutEffect(() => {
    if (at === "rest") return setPos({ x: geo.w * 0.72, y: geo.h * 0.8 });
    const root = document.querySelector<HTMLElement>("#hero-stage [data-island]");
    const el = root?.querySelector<HTMLElement>('[data-cursor="allow"]');
    if (!root || !el) return;
    const o = offsetIn(root, el);
    setPos({ x: geo.left + (o.x + el.offsetWidth * 0.5) * geo.S - 2, y: (o.y + el.offsetHeight * 0.55) * geo.S - 2 });
  }, [at, geo.w, geo.h, geo.left, geo.S]);

  return (
    <div
      className="pointer-events-none absolute top-0 left-0 z-30"
      style={{
        transform: `translate(${pos.x}px, ${pos.y}px)`,
        opacity: on ? 1 : 0,
        transition: instant ? "none" : `transform ${MOVE_MS}ms cubic-bezier(0.45, 0, 0.2, 1), opacity 300ms ease-out`,
      }}
    >
      {presses > 0 && (
        <span
          key={presses}
          className="press-ring absolute size-9 rounded-full border-2 border-white/70 bg-white/10"
          style={{ left: 2 - 18, top: 2 - 18 }}
        />
      )}
      <Arrow down={down} />
    </div>
  );
}

/** The macOS arrow itself, 20×24 with its tip at (2, 2); it shrinks a little while pressed. */
export function Arrow({ down }: { down: boolean }) {
  return (
    <svg
      width="20"
      height="24"
      viewBox="0 0 20 24"
      className="origin-top-left"
      style={{
        transform: down ? "scale(0.9)" : "none",
        transition: "transform 150ms",
        filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.45))",
      }}
    >
      <path
        d="M2 2 L2 18.5 L6.4 14.6 L9.3 21.2 L12.2 19.9 L9.3 13.4 L15.2 13.1 Z"
        fill="#111"
        stroke="#fff"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
