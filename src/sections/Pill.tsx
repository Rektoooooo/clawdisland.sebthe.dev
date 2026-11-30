import { useLayoutEffect, useRef, useState } from "react";
import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";
import { MenuBar } from "../components/Wallpaper";
import { StaticPill } from "../illustrations/island/Island";
import type { IslandState } from "../illustrations/island/metrics";

type PillState = Exclude<IslandState, { kind: "permission" | "completion" }>;

const STATES: { state: PillState; label: string; dot: string; alt: string }[] = [
  {
    state: { kind: "compact", mood: "writing", text: "Writing", bell: 1, sessions: 2 },
    label: "Working",
    dot: "bg-led-blue",
    alt: "The pill while Claude is writing, with one finished turn waiting",
  },
  {
    state: { kind: "compact", mood: "asking", text: "Question", bell: 2, sessions: 2 },
    label: "Needs you",
    dot: "bg-led-orange",
    alt: "The pill when Claude needs a permission or an answer",
  },
  {
    state: { kind: "compact", mood: "asking", text: "Your call", bell: 2, sessions: 0 },
    label: "Your call",
    dot: "bg-led-orange",
    alt: "The pill when a next step is waiting for your choice",
  },
  {
    state: { kind: "compact", mood: "done", text: "Done", bell: 2, sessions: 0 },
    label: "Done",
    dot: "bg-led-green",
    alt: "The pill with a bell for a finished turn you haven't seen",
  },
  { state: { kind: "idle" }, label: "Sleeping", dot: "bg-led-sleep", alt: "The pill when no session is running" },
];

/** The widest pill is 336pt; shown at up to 1.4x, and scaled down to fit narrow screens. */
const WIDEST = 336;

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export function Pill() {
  const [ref, width] = useWidth<HTMLUListElement>();
  const scale = width ? Math.min(1.4, width / WIDEST) : 1.4;
  return (
    <Section id="pill">
      <Rail pad="none">
        <div className={cx(headerPad, "pt-14 pb-10 sm:pt-16 md:pt-24 md:pb-14")}>
          <SectionHeader
            eyebrow="The pill"
            title="Every session, one glance away."
            lead="A small black pill around the camera says what Claude is up to, and a bell marks a finished turn you haven't seen. Hover it to open the island."
          />
        </div>
        <div className="px-5 pb-14 sm:px-6 md:px-10 md:pb-24 xl:px-12">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-white/8 wallpaper shadow-[0_30px_60px_-30px_rgba(0,0,0,0.85)]">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 dot-grid" />
              <MenuBar />
              <ul
                ref={ref}
                className="relative mx-auto flex max-w-xl flex-col items-center gap-9 px-6 pt-12 pb-12 md:gap-11 md:pt-16 md:pb-16"
              >
                {STATES.map((s) => (
                  <li key={s.label} className="flex flex-col items-center gap-4" aria-label={s.alt}>
                    <StaticPill state={s.state} scale={scale} />
                    <p className="flex items-center gap-2 text-sm font-medium text-ink/90">
                      <span aria-hidden="true" className={cx("size-2 rounded-full", s.dot)} />
                      {s.label}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </Rail>
    </Section>
  );
}
