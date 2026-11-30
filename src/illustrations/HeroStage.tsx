import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Island } from "./island/Island";
import { MacBook, type StageGeometry } from "./MacBook";
import { MoodGlow } from "./MoodGlow";
import { Caption } from "./Caption";
import { Cursor } from "./Cursor";
import { Terminal } from "./desktop/Terminal";
import { Editor } from "./desktop/Editor";
import { LedClock } from "../components/led";
import { usePrefersReducedMotion } from "../lib/motion";
import { glowOf } from "./island/metrics";
import { INITIAL, LOOP_FROM, LOOP_MS, PERMISSION_MS, TIMELINE, resolve, stateAt, type S } from "./island/timeline";

/**
 * The hero's MacBook with the live island at its camera. The island boots like the real app (a bouncy
 * pop out of the camera, Clawd's LEDs lighting up one by one), then plays a looped story (see
 * `island/timeline.ts`); a caption under the screen says what is happening, so every change has a
 * visible cause. The island's mood light colours the screen and the page behind it.
 *
 * `?t=<ms>` freezes a moment (screenshots); reduced motion shows the permission moment as a still frame.
 */
function frozenFromUrl(): number | null {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("t");
  return v !== null && v !== "" && !Number.isNaN(+v) ? +v : null;
}

/** The desktop under the menu bar: Claude Code in Terminal, an editor behind it. Drawn in points, scaled like the island. */
function Desktop({ g, typed, term }: { g: StageGeometry; typed: number; term: number }) {
  const pw = g.w / g.S;
  const wide = pw >= 700;
  const span = 850;
  const x0 = wide ? (pw - span) / 2 : 10;
  return (
    <div
      aria-hidden="true"
      className="absolute top-0 left-0 origin-top-left"
      style={{ width: pw, height: g.h / g.S, transform: `scale(${g.S})` }}
    >
      {wide && <Editor left={x0 + 410} top={52} width={440} height={300} edited={term >= 6} />}
      <Terminal left={x0} top={74} width={wide ? 520 : pw - 20} height={300} typed={typed} stage={term} />
    </div>
  );
}

export function HeroStage() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const frozenUrl = useRef(frozenFromUrl()).current;
  const frozen = frozenUrl ?? (reduced ? PERMISSION_MS : null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const [s, setS] = useState<S>(() => (frozen !== null ? stateAt(frozen) : INITIAL));
  const [cycle, setCycle] = useState(0);
  const elapsed = useRef(0);
  const startedAt = useRef(0);
  const looped = useRef(false);

  useEffect(() => {
    if (frozen !== null || paused || !visible) return;
    startedAt.current = performance.now() - elapsed.current;
    const timers: number[] = [];
    // Patches before the resume point are already in the state; the rest are scheduled.
    for (const [t, patch] of TIMELINE) {
      if (t < elapsed.current) continue;
      timers.push(window.setTimeout(() => setS((p) => ({ ...p, ...resolve(patch, p) })), t - elapsed.current));
    }
    timers.push(
      window.setTimeout(() => {
        looped.current = true;
        setS(stateAt(LOOP_FROM));
        setCycle((c) => c + 1);
      }, LOOP_MS - elapsed.current),
    );
    return () => {
      timers.forEach(window.clearTimeout);
      if (looped.current) {
        looped.current = false;
        elapsed.current = LOOP_FROM;
      } else {
        elapsed.current = performance.now() - startedAt.current;
      }
    };
  }, [frozen, paused, visible, cycle]);

  const stopped = paused || !visible;
  const instant = frozen !== null;

  return (
    <div id="hero-stage" ref={wrapRef} className="relative">
      {/* The island is the page's one light source. */}
      <MoodGlow
        glow={glowOf(s.island)}
        className="absolute top-[-9rem] left-1/2 -z-10 h-[46rem] w-[78rem] max-w-[220vw] -translate-x-1/2"
        alpha={0.3}
        shape="ellipse 50% 50% at 50% 38%"
      />
      <MacBook
        variant="hero"
        glow={glowOf(s.island)}
        rise={!instant}
        label="Clawd Island on a MacBook: the island pops out of the camera and boots, wakes as Claude thinks and writes, asks for a permission that gets allowed, then shows a completion card and goes back to sleep."
      >
        {(g: StageGeometry) => (
          <LedClock.Provider value={{ frozenAt: frozen !== null ? frozen / 1000 : undefined, paused: stopped }}>
            <Desktop g={g} typed={s.typed} term={s.term} />
            <Island
              state={s.island}
              scale={g.S}
              expandedW={g.E}
              left={g.left}
              bounce={s.bounce}
              bootAt={s.bootAt}
              hot={s.hot}
              down={s.down}
              instant={instant}
            />
            <Cursor geo={g} at={s.cursorAt} on={s.cursorOn} down={s.down} presses={s.presses} instant={instant} />
          </LedClock.Provider>
        )}
      </MacBook>
      <div className="relative mx-auto mt-5 flex min-h-9 max-w-[1100px] items-center justify-center md:mt-6">
        <Caption caption={s.caption} />
        {frozen === null && (
          <button
            type="button"
            data-hero-controls
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play illustration animation" : "Pause illustration animation"}
            className="absolute right-0 flex size-8 items-center justify-center rounded-full text-ink/55 ring-1 ring-white/10 transition hover:bg-white/8 hover:text-ink"
          >
            {paused ? <Play className="size-3 fill-current" /> : <Pause className="size-3 fill-current" />}
          </button>
        )}
      </div>
    </div>
  );
}
