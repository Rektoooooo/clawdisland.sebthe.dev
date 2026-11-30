import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Island } from "./island/Island";
import { LedClock } from "../components/led";
import { usePrefersReducedMotion } from "../lib/motion";
import {
  INITIAL,
  LOOP_MS,
  MOVE_MS,
  PERMISSION_MS,
  PROMPT,
  TIMELINE,
  resolve,
  stateAt,
  type Env,
  type S,
} from "./island/timeline";

/**
 * The framed stage under the hero headline: a MacBook screen top (wallpaper, menu bar, the camera pill)
 * with the live island at its top centre and a small terminal lower left, so every change of the
 * island has a visible cause. Looping, absolute-time story (see `island/timeline.ts`).
 *
 * The scene has a fixed design size; it is scaled to the container (never below MIN_SCALE) and, where
 * that would make it too small, the wallpaper at its sides is cropped instead.
 */
type Layout = {
  W: number;
  H: number;
  /** The island's scale over its real point size. */
  S: number;
  /** The popup's width in points (648 in the app; narrower on phones so the card fits). */
  E: number;
  term: { left: number; top: number; w: number };
};
const DESKTOP: Layout = { W: 1100, H: 520, S: 1.35, E: 648, term: { left: 36, top: 380, w: 450 } };
const PHONE: Layout = { W: 560, H: 456, S: 1.08, E: 500, term: { left: 16, top: 314, w: 336 } };
const MIN_SCALE = 0.62;
const PHONE_BELOW = 760;

const OUTPUT: { text: string; tone: "dim" | "warn" | "ok" }[] = [
  { text: "Thinking…", tone: "dim" },
  { text: "Editing middleware.ts…", tone: "dim" },
  { text: "Waiting for approval…", tone: "warn" },
  { text: "Edited middleware.ts  +3 −1", tone: "ok" },
  { text: "Done · all 8 tests pass", tone: "ok" },
];

function frozenFromUrl(): number | null {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("t");
  return v !== null && v !== "" && !Number.isNaN(+v) ? +v : null;
}

function Terminal({ s, left, top, w }: { s: S; left: number; top: number; w: number }) {
  const prompt = PROMPT.slice(0, s.typed);
  // The "waiting" line turns into "edited" once the permission is answered.
  const shown = OUTPUT.slice(0, s.lines).filter((_, i) => !(i === 2 && s.lines > 3));
  const submitted = s.typed > PROMPT.length;
  return (
    <div
      className="absolute overflow-hidden rounded-[10px] bg-[#16161a]/80 shadow-[0_0_0_1px_rgba(255,255,255,0.09),0_24px_48px_-16px_rgba(0,0,0,0.7)] backdrop-blur-xl"
      style={{ left, top, width: w, height: 134 }}
    >
      <div className="relative flex h-[26px] items-center border-b border-white/6 px-3">
        <span className="flex gap-1.5">
          <span className="size-[9px] rounded-full bg-[#ff5f57]" />
          <span className="size-[9px] rounded-full bg-[#febc2e]" />
          <span className="size-[9px] rounded-full bg-[#28c840]" />
        </span>
        <span className="absolute inset-x-0 text-center font-system text-[11px] text-white/45">claude — api</span>
      </div>
      <div className="flex h-[108px] flex-col justify-start gap-[2px] overflow-hidden px-3 pt-[9px] font-mono text-[12px] leading-[17px] text-white/85">
        <div className="flex items-baseline gap-2 whitespace-nowrap">
          <span className="w-3 shrink-0 text-center text-[#d97757]">❯</span>
          {submitted ? (
            <span className="text-white/55">{PROMPT}</span>
          ) : (
            <>
              {prompt}
              <span className="caret -ml-1 inline-block h-[13px] w-[7px] translate-y-[2px] bg-white/70" />
            </>
          )}
        </div>
        {shown.map((l) => (
          <div
            key={l.text}
            className="flex items-baseline gap-2 whitespace-nowrap"
            style={{ color: l.tone === "ok" ? "#30d158" : l.tone === "warn" ? "#ff9f0a" : "rgb(255 255 255 / 0.62)" }}
          >
            <span className="w-3 shrink-0 text-center">{l.tone === "ok" ? "✓" : l.tone === "warn" ? "!" : "•"}</span>
            {l.text}
          </div>
        ))}
      </div>
    </div>
  );
}

/** The macOS arrow, 20×24, with its tip 2px in. */
function Cursor({ s, instant }: { s: S; instant: boolean }) {
  return (
    <div
      className="pointer-events-none absolute top-0 left-0 z-30"
      style={{
        transform: `translate(${s.cursor.x}px, ${s.cursor.y}px)`,
        opacity: s.cursorOn ? 1 : 0,
        transition: instant ? "none" : `transform ${MOVE_MS}ms cubic-bezier(0.45, 0, 0.2, 1), opacity 300ms ease-out`,
      }}
    >
      {s.presses > 0 && (
        <span
          key={s.presses}
          className="press-ring absolute size-8 rounded-full border-2 border-white/70 bg-white/10"
          style={{ left: 2 - 16, top: 2 - 16 }}
        />
      )}
      <svg
        width="20"
        height="24"
        viewBox="0 0 20 24"
        className="origin-top-left"
        style={{
          transform: s.down ? "scale(0.9)" : "none",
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
    </div>
  );
}

function MenuBar({ wide }: { wide: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-0 flex h-9 items-center justify-between bg-black/25 px-5 font-system text-[13px] font-medium text-white/65 backdrop-blur-sm"
    >
      <span className="flex items-center gap-5">
        <span className="size-3 rounded-full bg-white/55" />
        {wide && (
          <>
            <b className="font-semibold text-white/85">Terminal</b>
            <span>Shell</span>
            <span>Edit</span>
            <span>View</span>
          </>
        )}
      </span>
      <span className="flex items-center gap-4">
        <span className="h-3 w-[22px] rounded-[4px] border border-white/45" />
        <span>Tue 9:41</span>
      </span>
    </div>
  );
}

export function HeroStage() {
  const frameRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(DESKTOP.W);
  const reduced = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const frozenUrl = useRef(frozenFromUrl()).current;
  // A frozen frame: `?t=<ms>` for screenshots, and the permission moment for reduced motion.
  const frozen = frozenUrl ?? (reduced ? PERMISSION_MS : null);

  // Measured before the first paint, so the stage is at its final size straight away.
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    setWidth(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const L = width >= PHONE_BELOW ? DESKTOP : PHONE;
  const k = Math.max(MIN_SCALE, Math.min(1, width / L.W));
  // The scene is as wide as the frame in its own pixels, so a narrow phone crops the wallpaper sides.
  const Wd = width / k;
  const dims = useRef({ w: Wd, h: L.H });
  dims.current = { w: Wd, h: L.H };

  const [s, setS] = useState<S>(() => (frozen !== null ? stateAt(frozen, null) : INITIAL));
  const [cycle, setCycle] = useState(0);
  const elapsed = useRef(0);
  const startedAt = useRef(0);
  const looped = useRef(false);

  const makeEnv = (): Env => ({
    ...dims.current,
    // Measured live, so the target stays right whatever the layout or the hero's scale.
    point: (name, fx = 0.5, fy = 0.5) => {
      const root = layerRef.current;
      const el = root?.querySelector(`[data-cursor="${name}"]`);
      if (!root || !el) return null;
      const rr = root.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const kk = rr.width / dims.current.w || 1;
      return { x: (r.left - rr.left + r.width * fx) / kk, y: (r.top - rr.top + r.height * fy) / kk };
    },
  });

  // A frozen frame, measured once the layout is in place (the cursor rests on the real Allow button).
  useLayoutEffect(() => {
    if (frozen === null) return;
    setS(stateAt(frozen, makeEnv()));
  }, [frozen, width]);

  useEffect(() => {
    if (frozen !== null || paused || !visible) return;
    const env = makeEnv();
    startedAt.current = performance.now() - elapsed.current;
    const timers: number[] = [];
    // Patches before the resume point are already in the state; the rest are scheduled.
    for (const [t, patch] of TIMELINE) {
      if (t < elapsed.current) continue;
      timers.push(window.setTimeout(() => setS((p) => ({ ...p, ...resolve(patch, env, p) })), t - elapsed.current));
    }
    timers.push(
      window.setTimeout(() => {
        looped.current = true;
        setS(INITIAL);
        setCycle((c) => c + 1);
      }, LOOP_MS - elapsed.current),
    );
    return () => {
      timers.forEach(window.clearTimeout);
      if (looped.current) {
        looped.current = false;
        elapsed.current = 0;
      } else {
        elapsed.current = performance.now() - startedAt.current;
      }
    };
  }, [frozen, paused, visible, cycle]);

  const stopped = paused || !visible;
  const instant = frozen !== null;

  return (
    <div
      id="hero-stage"
      ref={frameRef}
      role="img"
      aria-label="Clawd Island on a MacBook: the island wakes as a prompt runs in the terminal, a permission pops out and gets allowed, then a completion card shows what Claude did."
      className="relative mx-auto w-full max-w-[1100px] overflow-hidden rounded-3xl border border-white/8 wallpaper shadow-[0_40px_80px_-40px_rgba(217,119,87,0.35),0_30px_60px_-30px_rgba(0,0,0,0.9)]"
      style={{ height: L.H * k }}
    >
      <div className="absolute inset-0 dot-grid" aria-hidden="true" />
      <div
        ref={layerRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 origin-top-left select-none"
        style={{ width: Wd, height: L.H, transform: `scale(${k})` }}
      >
        <LedClock.Provider value={{ frozenAt: frozen !== null ? frozen / 1000 : undefined, paused: stopped }}>
          <MenuBar wide={Wd >= 900} />
          <Island
            state={s.island}
            scale={L.S}
            expandedW={L.E}
            left={Wd / 2 - (L.E / 2) * L.S}
            hot={s.hot}
            down={s.down}
            instant={instant}
          />
          <Terminal s={s} left={L.term.left} top={L.term.top} w={L.term.w} />
          <Cursor s={s} instant={instant} />
        </LedClock.Provider>
      </div>
      {frozen === null && (
        <button
          type="button"
          data-hero-controls
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play illustration animation" : "Pause illustration animation"}
          className="absolute right-3 bottom-3 z-20 flex size-9 items-center justify-center rounded-full bg-black/50 text-ink/80 ring-1 ring-white/12 backdrop-blur transition hover:bg-black/70 hover:text-ink"
        >
          {paused ? <Play className="size-3.5 fill-current" /> : <Pause className="size-3.5 fill-current" />}
        </button>
      )}
    </div>
  );
}
