import { useEffect, useState } from "react";
import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";
import { Clawd as LedClawd, Glyph, MOODS, MOOD_BY_ID, SleepZ, ledNow, type Mood, type MoodId } from "../components/led";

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

/** Clawd and his glyph for one mood (the sleeping Clawd has Zs instead). */
function Face({ mood, pixel, bootAt }: { mood: Mood; pixel: number; bootAt?: number }) {
  return (
    <>
      <LedClawd mood={mood.id} pixel={pixel} bootAt={bootAt} />
      {mood.id === "sleeping" ? (
        <SleepZ color={mood.color} pixel={pixel * 0.55} />
      ) : (
        <Glyph mood={mood.id} pixel={pixel} />
      )}
    </>
  );
}

/** One big Clawd that follows the mood under the pointer (or focus), lighting up LED by LED as it changes. */
function Featured({ id, bootAt, wide }: { id: MoodId; bootAt?: number; wide: boolean }) {
  const mood = MOOD_BY_ID[id];
  const pixel = wide ? 18 : 12;
  return (
    <div className="relative isolate flex min-h-[220px] flex-col items-center justify-center gap-6 overflow-hidden rounded-3xl border border-white/8 bg-surface px-6 py-10 text-center sm:min-h-[260px] md:flex-row md:justify-start md:gap-14 md:px-14 md:text-left">
      {MOODS.map((m) => (
        <div
          key={m.id}
          aria-hidden="true"
          className="absolute inset-0 -z-10 transition-opacity duration-[600ms] ease-out"
          style={{
            opacity: m.id === id ? 1 : 0,
            background: `radial-gradient(70% 90% at 22% 50%, color-mix(in oklab, ${m.color} 20%, transparent), transparent 72%)`,
          }}
        />
      ))}
      <div
        className="flex h-[96px] shrink-0 items-center justify-center gap-6 md:h-[120px] md:w-[300px] md:gap-8"
        aria-hidden="true"
      >
        <Face key={id} mood={mood} pixel={pixel} bootAt={bootAt} />
      </div>
      <div key={id} className="caption-in" aria-live="polite">
        <p className="font-display text-3xl font-[450] tracking-[-0.03em] text-ink sm:text-4xl">{mood.label}</p>
        <p className="mt-2 max-w-sm text-base text-muted-foreground">{mood.detail}</p>
      </div>
    </div>
  );
}

function MoodTile({
  mood,
  pixel,
  active,
  onSelect,
}: {
  mood: Mood;
  pixel: number;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <li
      tabIndex={0}
      onPointerEnter={onSelect}
      onFocus={onSelect}
      onClick={onSelect}
      className="relative flex flex-col overflow-hidden rounded-2xl border p-4 outline-offset-2 transition-colors duration-300 sm:p-5"
      style={{
        background: `radial-gradient(120% 90% at 50% 0%, color-mix(in oklab, ${mood.color} ${active ? 18 : 12}%, transparent), transparent 70%), color-mix(in oklab, ${mood.color} 3%, #0e0e11)`,
        borderColor: `color-mix(in oklab, ${mood.color} ${active ? 45 : 20}%, rgb(255 255 255 / 0.06))`,
      }}
    >
      <div className="flex h-[92px] items-center justify-center gap-4 sm:gap-5" aria-hidden="true">
        <Face mood={mood} pixel={pixel} />
      </div>
      <h3 className="mt-3 font-display text-[15px] font-medium text-ink">{mood.label}</h3>
      <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{mood.detail}</p>
    </li>
  );
}

export function Clawd() {
  const wide = useWide();
  const pixel = wide ? 9 : 7;
  const [id, setId] = useState<MoodId>("idle");
  const [bootAt, setBootAt] = useState<number | undefined>(undefined);
  const select = (next: MoodId) => {
    if (next === id) return;
    setId(next);
    setBootAt(ledNow());
  };
  return (
    <Section id="clawd">
      <Rail pad="none">
        <div className={cx(headerPad, "pt-16 pb-10 md:pt-28 md:pb-14")}>
          <SectionHeader
            eyebrow="Meet Clawd"
            title="A tiny LED friend with a mood for everything."
            lead="Clawd thinks, types, waits for you, celebrates and, when nothing runs, sleeps. Every state has its own animation and colour."
          />
        </div>
        <div className="px-5 pb-16 sm:px-6 md:px-10 md:pb-28 xl:px-12">
          <Reveal>
            <Featured id={id} bootAt={bootAt} wide={wide} />
            <ul
              className="mt-3 grid grid-cols-2 gap-3 md:mt-4 md:gap-4 lg:grid-cols-4"
              onPointerLeave={() => select("idle")}
              onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && select("idle")}
            >
              {MOODS.map((m) => (
                <MoodTile key={m.id} mood={m} pixel={pixel} active={m.id === id} onSelect={() => select(m.id)} />
              ))}
            </ul>
          </Reveal>
        </div>
      </Rail>
    </Section>
  );
}
