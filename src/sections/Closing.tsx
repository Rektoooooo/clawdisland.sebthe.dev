import { useEffect, useRef, useState } from "react";
import { Actions } from "../components/Buttons";
import { Container } from "../components/layout";
import { H2 } from "../components/typography";
import { Reveal } from "../components/Reveal";
import { MACOS_LINE } from "../lib/links";
import { Island } from "../illustrations/island/Island";
import { MoodGlow } from "../illustrations/MoodGlow";
import { LedClock, ledNow } from "../components/led";
import { glowOf, type IslandState } from "../illustrations/island/metrics";
import { usePrefersReducedMotion, useOnScreen } from "../lib/motion";

const SCALE = 1.6;
const E = 648;

const THINKING: IslandState = { kind: "compact", mood: "thinking", text: "Thinking", bell: 0, sessions: 1 };
const DONE: IslandState = { kind: "compact", mood: "done", text: "Done", bell: 1, sessions: 1 };

/**
 * The closing island: asleep until it scrolls into view, then it boots (pops out of the camera, Clawd's
 * LEDs light up), wakes, and idles with a gentle Thinking ↔ Done loop while it is on screen.
 */
function ClosingIsland() {
  const reduced = usePrefersReducedMotion();
  const [ref, on] = useOnScreen<HTMLDivElement>("-10% 0px");
  const [state, setState] = useState<IslandState>(reduced ? DONE : { kind: "hidden" });
  const [bounce, setBounce] = useState(0);
  const [bootAt, setBootAt] = useState<number | undefined>(undefined);
  const booted = useRef(false);

  useEffect(() => {
    if (reduced || !on) return;
    const timers: number[] = [];
    let flip = false;
    if (!booted.current) {
      booted.current = true;
      setState({ kind: "hidden" });
      timers.push(
        window.setTimeout(() => {
          setBootAt(ledNow() + 0.16);
          setState({ kind: "idle" });
        }, 200),
      );
      timers.push(window.setTimeout(() => setState(THINKING), 1900));
    }
    const loop = window.setInterval(() => {
      if (!booted.current) return;
      flip = !flip;
      setState(flip ? DONE : THINKING);
      if (flip) setBounce((b) => b + 1);
    }, 3200);
    return () => {
      timers.forEach(window.clearTimeout);
      window.clearInterval(loop);
    };
  }, [on, reduced]);

  return (
    <div ref={ref} className="relative mx-auto mb-12 h-[84px] w-full max-w-[360px] md:mb-16" aria-hidden="true">
      <MoodGlow
        glow={glowOf(state)}
        className="absolute top-[-9rem] left-1/2 h-[26rem] w-[44rem] max-w-[220%] -translate-x-1/2"
        alpha={0.4}
        shape="ellipse 50% 50% at 50% 45%"
      />
      <div className="absolute top-0 left-1/2 -translate-x-1/2" style={{ width: 0 }}>
        <LedClock.Provider value={{ frozenAt: reduced ? 0.7 : undefined, paused: !on }}>
          <Island
            state={state}
            scale={SCALE}
            expandedW={E}
            left={-(E * SCALE) / 2}
            bounce={bounce}
            bootAt={bootAt}
            instant={reduced}
          />
        </LedClock.Provider>
      </div>
    </div>
  );
}

export function Closing() {
  return (
    <section className="relative isolate overflow-hidden border-b border-white/6">
      <Container className="py-24 text-center md:py-40">
        <Reveal>
          <ClosingIsland />
          <H2 className="mx-auto max-w-3xl text-4xl leading-[1.05] tracking-[-0.035em] sm:text-5xl sm:leading-[1.05] xl:text-[4.25rem] xl:leading-[1.03]">
            Give Claude a home in your notch.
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
