import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { BatteryFull, Search, Wifi } from "lucide-react";
import { MoodGlow } from "./MoodGlow";
import type { Glow } from "./island/metrics";

/**
 * The top of a MacBook Pro display, drawn for the page: a thin aluminium edge with a highlight, a
 * black glass bezel, and the screen: a calm aurora wallpaper, a frosted menu bar and, over it, the
 * island at the camera (`children`). The bottom fades into the page, so the laptop reads as cropped
 * rather than cut.
 *
 * The screen has a fixed design size per layout and is scaled down to fit the frame (wider frames show
 * more wallpaper at the sides); a popup never gets wider than the screen.
 */
export type StageLayout = {
  /** Design width the screen is composed at, in px. */
  W: number;
  /** Design height of the visible part of the screen. */
  H: number;
  /** The island's scale over its real point size. */
  S: number;
  /** The popup's width in points (648 in the app; narrower where the screen is). */
  E: number;
  /** The share of the screen's height, at the bottom, that dissolves into the page. */
  fade: number;
};

const LAYOUTS = {
  hero: { W: 1100, H: 520, S: 1.35, E: 648, fade: 0.22 },
  story: { W: 720, H: 420, S: 1.1, E: 560, fade: 0.22 },
  phone: { W: 560, H: 380, S: 1.08, E: 520, fade: 0.14 },
} as const satisfies Record<string, StageLayout>;

export type StageGeometry = {
  /** The screen's design width: as wide as the frame in design px, so a narrow phone crops the sides. */
  w: number;
  h: number;
  /** Where the island's box starts, so the camera sits at the screen's centre. */
  left: number;
  S: number;
  E: number;
  /** Frame px per design px. */
  k: number;
};

function Menus({ level }: { level: number }) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-0 flex h-[34px] items-center justify-between bg-[#0a0b1e]/35 px-5 font-system text-[13px] font-medium text-white/70 backdrop-blur-md"
    >
      <span className="flex items-center gap-[22px]">
        <svg viewBox="0 0 24 24" className="size-[15px] fill-white/85" aria-hidden="true">
          <path d="M16.4 12.7c0-2.5 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9s-2-.9-3.3-.9c-1.7 0-3.2 1-4.1 2.5-1.7 3-.4 7.5 1.3 10 .8 1.2 1.8 2.5 3.1 2.5 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.4-.9-2.4-3.9zM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.100-.5 2.800-1.500z" />
        </svg>
        {level >= 1 && <b className="font-semibold text-white/90">Terminal</b>}
        {level >= 2 && (
          <>
            <span>Shell</span>
            <span>Edit</span>
            <span>View</span>
          </>
        )}
      </span>
      <span className="flex items-center gap-4">
        <Search className="size-[14px]" strokeWidth={2.2} />
        <Wifi className="size-[15px]" strokeWidth={2.2} />
        <BatteryFull className="size-[18px]" strokeWidth={1.8} />
        <span>Tue 9:41</span>
      </span>
    </div>
  );
}

/** The aurora: layered radial gradients, no dots. */
const AURORA = [
  "radial-gradient(52% 58% at 80% 6%, rgb(74 112 255 / 0.55), transparent 72%)",
  "radial-gradient(50% 62% at 18% 12%, rgb(128 72 226 / 0.5), transparent 74%)",
  "radial-gradient(40% 46% at 54% 0%, rgb(217 119 87 / 0.36), transparent 72%)",
  "radial-gradient(80% 60% at 50% 115%, rgb(52 72 170 / 0.38), transparent 72%)",
  "linear-gradient(180deg, #0b0d26 0%, #0f0f2b 50%, #0a0a1d 100%)",
].join(",");

export function MacBook({
  variant,
  glow,
  rise = false,
  label,
  children,
  className = "",
}: {
  variant: "hero" | "story";
  glow: Glow;
  /** Rises into place on load: opacity and translate, about a second, a soft ease. */
  rise?: boolean;
  label: string;
  children: (g: StageGeometry) => ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1100);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const bezel = Math.min(14, Math.max(5, width * 0.012));
  const edge = 1.5;
  const screenW = width - 2 * (bezel + edge);
  const layout: StageLayout =
    variant === "hero"
      ? screenW >= 740
        ? LAYOUTS.hero
        : LAYOUTS.phone
      : screenW >= 520
        ? LAYOUTS.story
        : LAYOUTS.phone;
  const k = Math.min(1, screenW / Math.max(layout.W, layout.E * layout.S + 16));
  const w = screenW / k;
  const screenH = layout.H * k;
  const radius = Math.min(22, Math.max(10, width * 0.02));
  const menus = w >= 900 ? 2 : w >= 640 ? 1 : 0;

  const geo: StageGeometry = { w, h: layout.H, left: w / 2 - (layout.E * layout.S) / 2, S: layout.S, E: layout.E, k };

  return (
    <div ref={ref} className={`relative mx-auto w-full max-w-[1100px] ${className}`}>
      <div
        role="img"
        aria-label={label}
        className={rise ? "rise" : undefined}
        style={{
          // The bottom of the display dissolves into the page.
          WebkitMaskImage: `linear-gradient(to bottom, #000 ${(1 - layout.fade) * 100}%, transparent 100%)`,
          maskImage: `linear-gradient(to bottom, #000 ${(1 - layout.fade) * 100}%, transparent 100%)`,
        }}
      >
        {/* The aluminium edge. */}
        <div
          style={{
            padding: `${edge}px ${edge}px 0`,
            borderRadius: `${radius}px ${radius}px 0 0`,
            background: "linear-gradient(180deg, #d4d6db 0%, #8d9097 2.5%, #4a4c52 10%, #2a2b2f 40%, #1c1d20 100%)",
            boxShadow: "0 -1px 0 rgb(255 255 255 / 0.12), 0 0 40px -10px rgb(0 0 0 / 0.9)",
          }}
        >
          {/* The black glass bezel. */}
          <div
            style={{
              padding: `${bezel}px ${bezel}px 0`,
              borderRadius: `${radius - edge}px ${radius - edge}px 0 0`,
              background: "#040405",
              boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.07)",
            }}
          >
            {/* The screen. */}
            <div
              className="relative overflow-hidden"
              style={{
                height: screenH,
                borderRadius: `${Math.max(4, bezel * 0.55)}px ${Math.max(4, bezel * 0.55)}px 0 0`,
                background: AURORA,
              }}
            >
              <MoodGlow glow={glow} className="absolute inset-0" alpha={0.55} shape="ellipse 55% 70% at 50% 0%" />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{ background: "linear-gradient(125deg, rgb(255 255 255 / 0.05), transparent 32%)" }}
              />
              <div
                className="pointer-events-none absolute top-0 left-0 origin-top-left select-none"
                style={{ width: w, height: layout.H, transform: `scale(${k})` }}
              >
                <Menus level={menus} />
                {children(geo)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
