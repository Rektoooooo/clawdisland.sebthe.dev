import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";
import { Shot, type ShotName } from "../components/Shot";

const STEPS: { shot: ShotName; title: string; alt: string }[] = [
  { shot: "onb-intro-1.9", title: "Clawd flies in", alt: "Clawd flying into the camera cutout at first launch" },
  { shot: "onb-welcome", title: "Welcome", alt: "The welcome step of the setup, opened from the island" },
  {
    shot: "onb-style",
    title: "Style, live on your island",
    alt: "Picking the island's style, with the change shown live",
  },
  { shot: "onb-connect-done", title: "Connect Claude Code", alt: "Connecting Claude Code, finished" },
  { shot: "onb-permissions", title: "Permissions", alt: "The permissions step of the setup" },
  { shot: "onb-stayawake-2.1", title: "StayAwake", alt: "The StayAwake step of the setup" },
  {
    shot: "onb-shortcuts-pressed",
    title: "Try the shortcuts",
    alt: "Trying the keyboard shortcuts, with a key pressed",
  },
  { shot: "onb-ready", title: "Ready", alt: "The final step: everything is ready" },
];

export function FirstLaunch() {
  const row = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) =>
    row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.7, behavior: "smooth" });
  const arrow =
    "hidden size-10 items-center justify-center rounded-full border border-white/10 bg-surface text-ink/80 transition-colors hover:bg-surface-2 hover:text-ink md:flex";

  return (
    <Section>
      <Rail pad="none">
        <div className={cx(headerPad, "flex items-end justify-between gap-8 pt-14 pb-10 sm:pt-16 md:pt-24 md:pb-14")}>
          <SectionHeader
            eyebrow="First launch"
            title="A welcome that sets everything up."
            lead="Clawd flies into the camera and the island opens into a short setup: your style, connecting Claude Code, permissions and shortcuts. Every step is optional."
          />
          <div className="flex gap-2 max-md:hidden">
            <button type="button" onClick={() => scroll(-1)} aria-label="Previous steps" className={arrow}>
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" onClick={() => scroll(1)} aria-label="Next steps" className={arrow}>
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
        <div className="pb-14 md:pb-24">
          <div
            ref={row}
            tabIndex={0}
            role="region"
            aria-label="Setup steps"
            className="scrollbar-none snap-x snap-mandatory scroll-pl-5 overflow-x-auto scroll-smooth focus-visible:outline-offset-[-2px] md:scroll-pl-10 xl:scroll-pl-12"
          >
            <ol className="flex gap-4 pl-4 after:block after:w-px after:shrink-0 md:gap-6 md:pl-10 xl:pl-12">
              {STEPS.map((s, i) => (
                <li
                  key={s.shot}
                  className="w-[min(22rem,calc(100vw-3rem))] shrink-0 snap-start sm:w-[30rem] xl:w-[36rem]"
                >
                  <Reveal delay={Math.min(i, 3) * 80} threshold={0}>
                    <figure>
                      <div className="overflow-hidden rounded-2xl border border-white/8 bg-surface shadow-[0_30px_60px_-30px_rgba(0,0,0,0.85)]">
                        <Shot name={s.shot} alt={s.alt} className="block h-auto w-full" />
                      </div>
                      <figcaption className="px-1 pt-4 text-sm text-muted-foreground">
                        <span className="mr-2 font-mono text-xs text-brand-content">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="font-medium text-ink">{s.title}</span>
                      </figcaption>
                    </figure>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Rail>
    </Section>
  );
}
