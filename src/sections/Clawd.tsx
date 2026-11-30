import { useEffect, useState } from "react";
import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";
import { Clawd as LedClawd, Glyph, MOODS, SleepZ, type Mood } from "../components/led";

/** One mood: Clawd big and animated, his glyph, the name and what he is doing. Tinted with the mood's colour. */
function useWide() {
  const [wide, setWide] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 640px)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

function MoodTile({ mood, pixel }: { mood: Mood; pixel: number }) {
  return (
    <li
      className="relative flex flex-col overflow-hidden rounded-2xl border p-4 sm:p-5"
      style={{
        background: `radial-gradient(120% 90% at 50% 0%, color-mix(in oklab, ${mood.color} 14%, transparent), transparent 70%), color-mix(in oklab, ${mood.color} 3%, #0e0e11)`,
        borderColor: `color-mix(in oklab, ${mood.color} 20%, rgb(255 255 255 / 0.06))`,
      }}
    >
      <div className="flex h-[92px] items-center justify-center gap-4 sm:gap-5" aria-hidden="true">
        <LedClawd mood={mood.id} pixel={pixel} />
        {mood.id === "sleeping" ? (
          <SleepZ color={mood.color} pixel={pixel * 0.55} />
        ) : (
          <Glyph mood={mood.id} pixel={pixel} />
        )}
      </div>
      <h3 className="mt-3 font-display text-[15px] font-medium text-ink">{mood.label}</h3>
      <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{mood.detail}</p>
    </li>
  );
}

export function Clawd() {
  const pixel = useWide() ? 9 : 7;
  return (
    <Section id="clawd">
      <Rail pad="none">
        <div className={cx(headerPad, "pt-14 pb-10 sm:pt-16 md:pt-24 md:pb-14")}>
          <SectionHeader
            eyebrow="Meet Clawd"
            title="A tiny LED friend with a mood for everything."
            lead="Clawd thinks, types, waits for you, celebrates and, when nothing runs, sleeps. Every state has its own animation and colour."
          />
        </div>
        <div className="px-5 pb-14 sm:px-6 md:px-10 md:pb-24 xl:px-12">
          <Reveal>
            <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
              {MOODS.map((m) => (
                <MoodTile key={m.id} mood={m} pixel={pixel} />
              ))}
            </ul>
          </Reveal>
        </div>
      </Rail>
    </Section>
  );
}
