import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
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
  hero: { W: 1100, H: 660, S: 1.35, E: 648, fade: 0.2 },
  story: { W: 680, H: 370, S: 0.97, E: 648, fade: 0.2 },
  phone: { W: 560, H: 380, S: 1.08, E: 520, fade: 0.14 },
  /** The closing strip: just the top of the screen, large, and a long dissolve. The island is compact only. */
  closing: { W: 1280, H: 236, S: 1.6, E: 648, fade: 0.52 },
  closingPhone: { W: 372, H: 150, S: 1, E: 372, fade: 0.46 },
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

const MENUS = ["Shell", "Edit", "View", "Window", "Help"];
/** Rough widths in points of "Terminal" and each menu at 13pt, and the gap between menu titles. */
const MENU_W = [56, 36, 30, 34, 52, 34];
const MENU_GAP = 18;

/** Monochrome status glyphs, drawn in points (13pt text beside them). */
export function Glyphs() {
  const c = "rgb(255 255 255 / 0.88)";
  return (
    <>
      {/* Spotlight */}
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round">
        <circle cx="6" cy="6" r="4.3" />
        <path d="m9.300 9.300 3.200 3.200" />
      </svg>
      {/* Control Centre: two toggles */}
      <svg width="15" height="14" viewBox="0 0 15 14" fill="none" stroke={c} strokeWidth="1.2">
        <rect x="0.700" y="0.700" width="13.600" height="5.100" rx="2.550" />
        <circle cx="4" cy="3.250" r="1.500" fill={c} stroke="none" />
        <rect x="0.700" y="8.200" width="13.600" height="5.100" rx="2.550" />
        <circle cx="11" cy="10.750" r="1.500" fill={c} stroke="none" />
      </svg>
      {/* Wi-Fi */}
      <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round">
        <path d="M1.200 4.300a9.600 9.600 0 0 1 13.600 0M3.500 6.800a6.300 6.300 0 0 1 9 0M5.800 9.200a3 3 0 0 1 4.400 0" />
        <circle cx="8" cy="10.900" r="0.500" fill={c} />
      </svg>
      {/* Battery */}
      <svg width="26" height="12" viewBox="0 0 26 12" fill="none">
        <rect
          x="0.600"
          y="0.600"
          width="22"
          height="10.800"
          rx="3"
          stroke={c}
          strokeOpacity="0.6"
          strokeWidth="1.100"
        />
        <rect x="2.200" y="2.200" width="16" height="7.600" rx="1.700" fill={c} />
        <path d="M24.200 4v4c.9-.3 1.500-1.100 1.500-2s-.6-1.700-1.500-2Z" fill={c} fillOpacity="0.6" />
      </svg>
    </>
  );
}

/**
 * The menu bar of a Mac with a camera housing: 40pt tall, the island row sitting centred in it. Drawn in
 * points and scaled by the island's own scale `S`, so bar, text and island keep their real proportions.
 */
export function MenuBar({
  w,
  S,
  titles = true,
  status = true,
  className = "",
}: {
  w: number;
  S: number;
  /** The app's menu titles at the left. */
  titles?: boolean;
  /** The status glyphs and the clock at the right. */
  status?: boolean;
  className?: string;
}) {
  // Titles stop short of the island's compact left wing.
  const room = titles ? w / S / 2 - 190 : -1;
  let used = 14 + MENU_W[0];
  const shown = used > room ? 0 : 1 + MENUS.filter((_, i) => (used += MENU_GAP + MENU_W[i + 1]) <= room).length;
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-x-0 top-0 overflow-hidden border-b border-white/[0.08] bg-black/35 backdrop-blur-md ${className}`}
      style={{ height: 40 * S }}
    >
      <div
        className="flex origin-top-left items-center justify-between font-system text-[13px] leading-none font-medium text-white/[0.88]"
        style={{ width: w / S, height: 40, transform: `scale(${S})`, padding: "0 14px" }}
      >
        <span className="flex items-center" style={{ gap: MENU_GAP }}>
          {shown >= 1 && <b className="font-semibold">Terminal</b>}
          {MENUS.slice(0, Math.max(0, shown - 1)).map((m) => (
            <span key={m}>{m}</span>
          ))}
        </span>
        {status && (
          <span className="flex items-center gap-[14px]">
            <Glyphs />
            <span>Tue 9:41</span>
          </span>
        )}
      </div>
    </div>
  );
}

/** The aurora: layered radial gradients, no dots. */
export const AURORA = [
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
  variant: "hero" | "story" | "closing";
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
      : variant === "closing"
        ? screenW >= 640
          ? LAYOUTS.closing
          : LAYOUTS.closingPhone
        : screenW >= 520
          ? LAYOUTS.story
          : LAYOUTS.phone;
  const k = Math.min(1, screenW / Math.max(layout.W, layout.E * layout.S + 16));
  const w = screenW / k;
  const screenH = layout.H * k;
  const radius = Math.min(22, Math.max(10, width * 0.02));

  const geo: StageGeometry = { w, h: layout.H, left: w / 2 - (layout.E * layout.S) / 2, S: layout.S, E: layout.E, k };

  return (
    <div
      ref={ref}
      className={`relative mx-auto w-full ${variant === "story" ? "max-w-[1100px]" : "max-w-[1240px]"} ${className}`}
    >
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
                <MenuBar w={w} S={layout.S} status={w / layout.S > 420} />
                {children(geo)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
