import { useRef } from "react";
import { Actions, Fineprint } from "../components/Buttons";
import { Container } from "../components/layout";
import { H2 } from "../components/typography";
import { Reveal } from "../components/Reveal";
import { LedClock } from "../components/led";
import { usePrefersReducedMotion, useOnScreen } from "../lib/motion";
import { useTimeline, type Timeline } from "../lib/useTimeline";
import { Island } from "../illustrations/island/Island";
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

const SCALE = 1.6;
const E = 648;

/**
 * The closing island: floating at the top of the section in its own glow, centred above the headline.
 * It boots the first time it scrolls into view and plays only while on screen, so a scroll away and
 * back resumes where it was (and is never caught asleep).
 */
function ClosingIsland() {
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

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Clawd Island's pill thinking, writing and finishing a task."
      className="relative mx-auto mb-12 h-[84px] w-full max-w-[420px] md:mb-16"
    >
      <MoodGlow
        glow={glowOf(s.island)}
        className="absolute top-[-9rem] left-1/2 h-[26rem] w-[44rem] max-w-[220%] -translate-x-1/2"
        alpha={0.4}
        shape="ellipse 50% 50% at 50% 45%"
      />
      <div className="absolute top-0 left-1/2" style={{ width: 0 }}>
        <LedClock.Provider value={{ frozenAt: frozen !== null ? frozen / 1000 : undefined, paused: !on }}>
          <Island
            state={s.island}
            scale={SCALE}
            expandedW={E}
            left={-(E * SCALE) / 2}
            bounce={s.bounce}
            bootAt={s.bootAt}
            centred
            instant={frozen !== null}
          />
        </LedClock.Provider>
      </div>
    </div>
  );
}

export function Closing() {
  return (
    <section id="closing" className="relative isolate overflow-hidden border-b border-white/6">
      <Container className="pt-20 pb-24 text-center md:pt-32 md:pb-40">
        <Reveal y={24}>
          <ClosingIsland />
          <H2 className="mx-auto max-w-3xl text-4xl leading-[1.05] tracking-[-0.035em] sm:text-5xl sm:leading-[1.05] xl:text-[4.25rem] xl:leading-[1.03]">
            Give Claude the home it deserves.
          </H2>
          {/* The app's fallback buy link is /#pricing. */}
          <div id="pricing" className="mt-10 scroll-mt-24">
            <Actions center />
            <Fineprint className="mt-5" />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
