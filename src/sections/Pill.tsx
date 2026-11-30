import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";
import { Shot, type ShotName } from "../components/Shot";
import { MenuBar } from "../components/Wallpaper";

const STATES: { shot: ShotName; label: string; dot: string; alt: string; span: string }[] = [
  {
    shot: "collapsed-working",
    label: "Working",
    dot: "bg-led-blue",
    alt: "The pill while Claude is writing, with one finished turn waiting",
    span: "lg:col-span-2",
  },
  {
    shot: "collapsed-question",
    label: "Needs you",
    dot: "bg-led-orange",
    alt: "The pill when Claude needs a permission or an answer",
    span: "lg:col-span-2",
  },
  {
    shot: "collapsed-nextstep",
    label: "Your call",
    dot: "bg-led-orange",
    alt: "The pill when a next step is waiting for your choice",
    span: "lg:col-span-2",
  },
  {
    shot: "collapsed-done",
    label: "Done",
    dot: "bg-led-green",
    alt: "The pill with a bell for a finished turn you haven't seen",
    span: "lg:col-span-3",
  },
  {
    shot: "collapsed-idle",
    label: "Sleeping",
    dot: "bg-led-sleep",
    alt: "The pill when no session is running",
    span: "lg:col-span-3",
  },
];

export function Pill() {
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
              <div className="relative scrollbar-none snap-x snap-mandatory overflow-x-auto lg:overflow-visible">
                <ul className="flex gap-8 px-6 pt-10 pb-10 lg:grid lg:grid-cols-6 lg:gap-x-6 lg:gap-y-14 lg:px-12 lg:pt-14 lg:pb-14">
                  {STATES.map((s) => (
                    <li
                      key={s.label}
                      className={cx("flex shrink-0 snap-center flex-col items-center gap-4 max-lg:w-[21rem]", s.span)}
                    >
                      <Shot name={s.shot} alt={s.alt} className="drop-shadow-[0_10px_24px_rgba(0,0,0,0.5)]" />
                      <p className="flex items-center gap-2 text-sm font-medium text-ink/90">
                        <span aria-hidden="true" className={cx("size-2 rounded-full", s.dot)} />
                        {s.label}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </Rail>
    </Section>
  );
}
