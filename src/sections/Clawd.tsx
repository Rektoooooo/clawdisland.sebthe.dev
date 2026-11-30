import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";

export function Clawd() {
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
          {/* TODO(worker 2): fill with the LED mood grid (live Clawd animations with their names). */}
          <div data-todo="moods" className="min-h-64 rounded-3xl border border-white/8 bg-surface" />
        </div>
      </Rail>
    </Section>
  );
}
