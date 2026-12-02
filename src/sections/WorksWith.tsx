import { useRef, useState } from "react";
import { LedClock } from "../components/led";
import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";
import { Island } from "../illustrations/island/Island";
import { ROW, type IslandState } from "../illustrations/island/metrics";
import { useScene } from "./details/kit";
import { APPS } from "./works/apps";
import { Sphere } from "./works/Sphere";
import "./works/works.css";

const WORKING: IslandState = { kind: "compact", mood: "writing", text: "Writing", bell: 0, sessions: 3 };
/** The island's expanded width in points (only its compact shape shows here). */
const E = 520;

/** `?works=<app id>` holds the ball still with that app at the front: screenshots. */
function frozenFromUrl(): number | null {
  if (typeof window === "undefined") return null;
  const i = APPS.findIndex((a) => a.id === new URLSearchParams(window.location.search).get("works"));
  return i < 0 ? null : i;
}

/**
 * Works with all your favourite terminals: the island, and under it a ball of their logos turning. The
 * app facing you is spelled out beside it: where a click on its session lands, the exact session or
 * just the app.
 */
export function WorksWith() {
  const frozen = useRef(frozenFromUrl()).current;
  const { ref, on, reduced, width } = useScene();
  const [front, setFront] = useState(frozen ?? 0);
  const still = frozen !== null || reduced;
  const size = Math.max(280, Math.min(width, 460));
  // The island at the top, where it lives on your screen; the ball turns under it.
  const is = Math.min(0.8, Math.max(0.55, size / 540));
  const top = (ROW.top + ROW.h) * is + 10;

  return (
    <Section id="works-with">
      <Rail pad="none">
        <div className={cx(headerPad, "py-14 sm:py-16 md:py-24")}>
          <div className="grid items-center gap-y-8 lg:grid-cols-2 lg:gap-x-14">
            <SectionHeader
              className="lg:col-start-1 lg:row-start-1 lg:self-end"
              eyebrow="Works with"
              title="All your favorite terminals."
              lead="A click on a session takes you right to it."
            />

            <Reveal className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <div ref={ref} aria-hidden="true" className="relative" style={{ height: top + size }}>
                <div className="absolute top-0 left-1/2 w-0">
                  <LedClock.Provider value={{ frozenAt: still ? 0.7 : undefined, paused: !on }}>
                    <Island state={WORKING} scale={is} expandedW={E} left={-(E * is) / 2} centred instant={still} />
                  </LedClock.Provider>
                </div>
                <div style={{ paddingTop: top }}>
                  <Sphere
                    apps={APPS}
                    size={size}
                    on={on}
                    still={still}
                    start={frozen ?? 0}
                    seek={still ? (frozen ?? -1) : -1}
                    onFront={setFront}
                  />
                </div>
              </div>
            </Reveal>

            {/* The app facing you. Every line sits in one cell, only one shown, so nothing under it moves
                while the ball turns. */}
            <div className="grid lg:col-start-1 lg:row-start-2 lg:self-start">
              {APPS.map((a, i) => (
                <div
                  key={a.id}
                  aria-hidden={i !== front}
                  className={cx(
                    "col-start-1 row-start-1 transition-[opacity,translate] duration-300 ease-out-soft",
                    i === front ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1 opacity-0",
                  )}
                >
                  <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xl leading-7 text-ink">
                    {a.name}
                    <span
                      className={cx(
                        "rounded-md border px-1.5 text-xs leading-5 whitespace-nowrap",
                        a.exact ? "border-brand/40 text-brand-content" : "border-white/12 text-ink/60",
                      )}
                    >
                      {a.exact ? "Exact session" : "App only"}
                    </span>
                  </p>
                  <p className="mt-1 text-base text-muted-foreground">{a.lands}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Rail>
    </Section>
  );
}
