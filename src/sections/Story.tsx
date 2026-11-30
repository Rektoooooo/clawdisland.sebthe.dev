import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cx } from "../components/layout";
import { Eyebrow, H2, symbolize } from "../components/typography";
import { Desktop } from "../illustrations/desktop/Desktop";
import { Island } from "../illustrations/island/Island";
import { MacBook, type StageGeometry } from "../illustrations/MacBook";
import { MoodGlow } from "../illustrations/MoodGlow";
import { Caption } from "../illustrations/Caption";
import { LedClock } from "../components/led";
import { PROMPT } from "../illustrations/island/timeline";
import { glowOf } from "../illustrations/island/metrics";
import { usePrefersReducedMotion } from "../lib/motion";
import { CHAPTERS } from "./storyData";

/** `?chapter=<1-5>&step=<n>` freezes a state (screenshots). */
function frozenFromUrl(): { chapter: number; step: number } | null {
  if (typeof window === "undefined") return null;
  const q = new URLSearchParams(window.location.search);
  const c = q.get("chapter");
  if (c === null || Number.isNaN(+c)) return null;
  const chapter = Math.min(CHAPTERS.length, Math.max(1, Math.round(+c))) - 1;
  const step = Math.min(CHAPTERS[chapter].steps.length, Math.max(1, Math.round(+(q.get("step") ?? 1)))) - 1;
  return { chapter, step };
}

/**
 * The stage changes at most this often: each change gets time to land (the island's spring, the
 * caption's swap, a terminal line) before the next starts. A quick scroll skips straight to where it
 * stops instead of flicking through every step on the way.
 */
const DWELL_MS = 650;

type At = { chapter: number; step: number };

/**
 * "One island. Every moment.": five chapters beside a pinned MacBook (on a phone, the screen pins to the
 * top and the chapters scroll beneath it). The island's state follows the scroll: each chapter is split
 * into steps at even thresholds of its own progress, and the island springs from one to the next, paced
 * by `DWELL_MS`.
 */
export function Story() {
  const frozen = useRef(frozenFromUrl()).current;
  const reduced = usePrefersReducedMotion();
  const [at, setAt] = useState<At>(frozen ?? { chapter: 0, step: 0 });
  /** The chapter under the reading line, at once: the text you read lights up without waiting for the stage. */
  const [reading, setReading] = useState(at.chapter);
  const [bounce, setBounce] = useState(0);
  const [onScreen, setOnScreen] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const fillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  /** What the stage shows, and where the scroll wants it. */
  const atRef = useRef(at);
  const targetRef = useRef(at);

  // The scroll: which chapter holds the reading line, and how far through it we are.
  useEffect(() => {
    if (frozen) return;
    let raf = 0;
    let timer = 0;
    let changedAt = -Infinity;
    // Shows the latest target, at once if the stage has been still for `DWELL_MS`, else when it has.
    const show = () => {
      timer = 0;
      const next = targetRef.current;
      const cur = atRef.current;
      if (next.chapter === cur.chapter && next.step === cur.step) return;
      const wait = changedAt + DWELL_MS - performance.now();
      if (wait > 0) {
        timer = window.setTimeout(show, wait);
        return;
      }
      changedAt = performance.now();
      atRef.current = next;
      setAt(next);
    };
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      const sticky = stickyRef.current?.getBoundingClientRect();
      // The reading line: the middle of the free space (under the 56px nav, beside the screen on desktop;
      // under the screen on a phone), the same line the desktop stage is centred on.
      const line = desktop || !sticky ? (56 + vh) / 2 : (sticky.bottom + vh) / 2;
      const rects = chapterRefs.current.map((el) => el?.getBoundingClientRect());
      let chapter = 0;
      let p = 0;
      rects.forEach((r, i) => {
        if (!r) return;
        if (line >= r.top) {
          chapter = i;
          p = Math.min(0.999, Math.max(0, (line - r.top) / r.height));
        }
      });
      const n = CHAPTERS[chapter].steps.length;
      const step = Math.min(n - 1, Math.floor(p * n));
      // The bars follow the scroll itself, every frame.
      fillRefs.current.forEach((el, i) => {
        if (el) el.style.transform = `scaleX(${i < chapter ? 1 : i === chapter ? p : 0})`;
      });
      const prev = targetRef.current;
      if (prev.chapter !== chapter || prev.step !== step) {
        targetRef.current = { chapter, step };
        if (prev.chapter !== chapter) setReading(chapter);
        if (!timer) show();
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [frozen]);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const step = CHAPTERS[at.chapter].steps[at.step];
  // Each arrival that needs you gives the island its attention bounce.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (step.bounce && onScreen) setBounce((b) => b + 1);
  }, [at.chapter, at.step]);

  const instant = reduced || frozen !== null;
  const glow = glowOf(step.island);

  return (
    <section id="story" className="w-full overflow-x-clip border-b border-white/6">
      <div className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-12 xl:px-24">
        <div className="pt-16 pb-10 md:pt-24 md:pb-14">
          <Eyebrow className="mb-3">Features</Eyebrow>
          <H2 className="max-w-3xl text-4xl leading-[1.05] tracking-[-0.035em] sm:text-5xl sm:leading-[1.05] xl:text-[4rem] xl:leading-[1.03]">
            One island. Every moment.
          </H2>
        </div>
        <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-8 xl:gap-x-12">
          {/* The screen. On a phone it pins to the top, on a solid band the chapters scroll beneath. */}
          <div
            ref={stickyRef}
            className="sticky top-14 z-20 -mx-4 border-b border-white/6 bg-background px-3 pt-3 pb-2 sm:-mx-6 sm:px-6 lg:static lg:z-auto lg:col-start-2 lg:row-start-1 lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:pt-0"
          >
            {/* On desktop the stage is centred in the viewport under the nav, on the same line as the chapter text. */}
            <div
              id="story-stage"
              ref={stageRef}
              className="relative lg:sticky lg:top-14 lg:flex lg:h-[calc(100svh-3.5rem)] lg:flex-col lg:justify-center"
            >
              <div className="relative">
                <MoodGlow
                  glow={glow}
                  className="absolute top-[-4rem] left-1/2 -z-10 h-[30rem] w-[44rem] max-w-[200%] -translate-x-1/2"
                  alpha={0.22}
                  shape="ellipse 50% 50% at 50% 40%"
                />
                <MacBook
                  variant="story"
                  glow={glow}
                  label="Clawd Island on a MacBook, changing with each chapter: working states, a permission, a question and a plan, a completion card, the session switcher and the sleeping island."
                >
                  {(g: StageGeometry) => (
                    <LedClock.Provider value={{ frozenAt: frozen ? 0.7 : undefined, paused: !onScreen }}>
                      <Desktop g={g} typed={step.term > 0 ? PROMPT.length : 0} term={step.term} dim={0.85} />
                      <Island
                        state={step.island}
                        scale={g.S}
                        expandedW={g.E}
                        left={g.left}
                        bounce={bounce}
                        highlight={step.highlight}
                        hover={step.hover}
                        instant={instant}
                      />
                    </LedClock.Provider>
                  )}
                </MacBook>
                <div className="mt-3 md:mt-4">
                  <Caption caption={step.caption} />
                  <ol className="mx-auto mt-1 flex max-w-[22rem] gap-1.5" aria-label="Chapters">
                    {CHAPTERS.map((c, i) => (
                      <li key={c.title} className="flex-1">
                        <a
                          href={`#story-ch-${i + 1}`}
                          aria-label={`Chapter ${i + 1}: ${c.title}`}
                          aria-current={i === reading ? "step" : undefined}
                          className="block py-2"
                        >
                          <span className="block h-[3px] overflow-hidden rounded-full bg-white/12">
                            <span
                              ref={(el) => {
                                fillRefs.current[i] = el;
                              }}
                              className="block h-full origin-left bg-ink/80"
                              // Set once: after that the scroll writes it (a re-render must not reset it).
                              style={{
                                transform: `scaleX(${frozen ? (i < frozen.chapter ? 1 : i === frozen.chapter ? 0.5 : 0) : 0})`,
                              }}
                            />
                          </span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-start-1 lg:row-start-1">
            {CHAPTERS.map((c, i) => (
              <section
                key={c.title}
                id={`story-ch-${i + 1}`}
                ref={(el) => {
                  chapterRefs.current[i] = el;
                }}
                aria-label={c.title}
                className="flex min-h-[58vh] scroll-mt-40 items-center py-10 lg:min-h-[90vh] lg:scroll-mt-0 lg:pr-6"
              >
                <div
                  className={cx(
                    "max-w-md transition-opacity duration-500 ease-out",
                    i === reading ? "opacity-100" : "opacity-30",
                  )}
                >
                  <p className="mb-4 font-mono text-xs tracking-wide text-brand-content tabular-nums">
                    {String(i + 1).padStart(2, "0")} / {String(CHAPTERS.length).padStart(2, "0")}
                  </p>
                  <h3 className="font-display text-[2rem] leading-[1.08] font-[450] tracking-[-0.03em] text-ink sm:text-4xl xl:text-[2.75rem]">
                    {c.title}
                  </h3>
                  <p className="mt-5 text-base leading-7 text-muted-foreground xl:text-lg xl:leading-8">
                    {symbolize(c.text)}
                  </p>
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
