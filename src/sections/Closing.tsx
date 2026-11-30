import { useRef } from "react";
import { Actions } from "../components/Buttons";
import { Container } from "../components/layout";
import { H2 } from "../components/typography";
import { Reveal } from "../components/Reveal";
import { LedClock } from "../components/led";
import { MACOS_LINE } from "../lib/links";
import { usePrefersReducedMotion, useOnScreen } from "../lib/motion";
import { useTimeline, type Timeline } from "../lib/useTimeline";
import { Island } from "../illustrations/island/Island";
import { MacBook } from "../illustrations/MacBook";
import { MoodGlow } from "../illustrations/MoodGlow";
import { glowOf, type IslandState } from "../illustrations/island/metrics";

/** What the closing island shows; the timeline patches it at absolute times. */
type S = { island: IslandState; bounce: number; bootAt?: number };

const INITIAL: S = { island: { kind: "hidden" }, bounce: 0 };
const compact = (mood: "thinking" | "writing" | "done", text: string, bell: number): IslandState => ({
  kind: "compact",
  mood,
  text,
  bell,
  sessions: 1,
});

/** Clawd's LEDs wait for the shape to start growing (Theme.Motion.bootDelay). */
const BOOT_DELAY = 0.16;

/**
 * Boots once (out of the camera, the LEDs lighting up; it sleeps for well under a second), then loops
 * Thinking → Writing → Done (a bell and an attention bounce) → Thinking, and never sleeps again.
 */
const TIMELINE: Timeline<S> = [
  [0, { island: { kind: "hidden" } }],
  [300, (env) => ({ island: { kind: "idle" }, bootAt: env.now + BOOT_DELAY })],
  [1000, { island: compact("thinking", "Thinking", 0) }],
  [3400, { island: compact("writing", "Writing", 0) }],
  [5900, (_e, s) => ({ island: compact("done", "Done", 1), bounce: s.bounce + 1 })],
];
const LOOP_FROM = 1000;
const LOOP_MS = 9000;
/** The still frame for reduced motion (Done, with its bell). `?closing=4600` is a Writing moment. */
const DONE_MS = 7200;

/** `?closing=<ms>` freezes the island at that moment (screenshots). */
function frozenFromUrl(): number | null {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("closing");
  return v !== null && v !== "" && !Number.isNaN(+v) ? +v : null;
}

/**
 * The closing island on a Mac: the top of a MacBook, the island in the middle of a real menu bar, awake.
 * It boots the first time it scrolls into view and plays only while on screen, so a scroll away and
 * back resumes where it was (and is never caught asleep).
 */
function ClosingStage() {
  const reduced = usePrefersReducedMotion();
  const [ref, on] = useOnScreen<HTMLDivElement>("-8% 0px");
  const frozenUrl = useRef(frozenFromUrl()).current;
  const frozen = frozenUrl ?? (reduced ? DONE_MS : null);
  const s = useTimeline<S>({
    timeline: TIMELINE,
    initial: INITIAL,
    loopFrom: LOOP_FROM,
    loopMs: LOOP_MS,
    visible: on,
    frozen,
  });
  const glow = glowOf(s.island);

  return (
    <div ref={ref} className="relative">
      {/* The island is the section's one light source. */}
      <MoodGlow
        glow={glow}
        className="absolute top-[-6rem] left-1/2 -z-10 h-[34rem] w-[70rem] max-w-[220vw] -translate-x-1/2"
        alpha={0.26}
        shape="ellipse 50% 50% at 50% 40%"
      />
      <MacBook
        variant="closing"
        glow={glow}
        label="Clawd Island on a Mac: the island sits around the camera in the middle of the menu bar, thinking, writing and finishing a task."
      >
        {(g) => (
          <LedClock.Provider value={{ frozenAt: frozen !== null ? frozen / 1000 : undefined, paused: !on }}>
            <Island
              state={s.island}
              scale={g.S}
              expandedW={g.E}
              left={g.left}
              bounce={s.bounce}
              bootAt={s.bootAt}
              instant={frozen !== null}
            />
          </LedClock.Provider>
        )}
      </MacBook>
    </div>
  );
}

export function Closing() {
  return (
    <section id="closing" className="relative isolate overflow-hidden border-b border-white/6">
      <Container className="pt-14 pb-24 text-center md:pt-24 md:pb-40">
        <Reveal y={24}>
          <ClosingStage />
          {/* Over the screen's dissolve, painted above it so both lines are the same white. */}
          <H2 className="relative z-10 mx-auto -mt-10 max-w-3xl text-4xl leading-[1.05] tracking-[-0.035em] sm:text-5xl sm:leading-[1.05] md:-mt-16 xl:text-[4.25rem] xl:leading-[1.03]">
            Give Claude its own Dynamic Island.
          </H2>
          <div className="mt-10">
            <Actions center />
          </div>
          <p className="mt-5 text-sm text-muted-foreground">{MACOS_LINE}</p>
        </Reveal>
      </Container>
    </section>
  );
}
