import { useEffect, useState } from "react";
import { FitArt } from "../components/cards";
import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";
import { Shot, type ShotName } from "../components/Shot";
import { MenuBar, Wallpaper } from "../components/Wallpaper";
import { useOnScreen, usePrefersReducedMotion } from "../lib/motion";

const TABS: { id: string; label: string; caption: string; shot: ShotName; alt: string }[] = [
  {
    id: "permissions",
    label: "Permissions",
    caption: "Allow, deny or always allow, with the diff of the edit.",
    shot: "permission",
    alt: "A permission request for an edit, with the diff and Deny, Always allow and Allow buttons",
  },
  {
    id: "questions",
    label: "Questions",
    caption: "Single or multiple choice, even several questions at once.",
    shot: "question",
    alt: "A question from Claude with choices to pick from",
  },
  {
    id: "plans",
    label: "Plans",
    caption: "Read the plan, then approve it or keep planning.",
    shot: "plan",
    alt: "A plan from Claude with Approve and Keep planning buttons",
  },
];

const ADVANCE_MS = 4500;

export function Answer() {
  const [active, setActive] = useState(0);
  // Auto-advance until the first click on a tab.
  const [auto, setAuto] = useState(true);
  const [ref, on] = useOnScreen<HTMLDivElement>("0px");
  const reduced = usePrefersReducedMotion();
  const running = auto && on && !reduced;

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setActive((i) => (i + 1) % TABS.length), ADVANCE_MS);
    return () => window.clearTimeout(id);
  }, [running, active]);

  return (
    <Section id="features">
      <Rail pad="none">
        <div className={cx(headerPad, "pt-14 pb-10 sm:pt-16 md:pt-24 md:pb-14")}>
          <SectionHeader
            eyebrow="Answer from the island"
            title="Answer without switching windows."
            lead="Permissions, questions and plans pop out of the island for a few seconds, then wait in the pill until you hover. Every answer goes straight back to Claude Code."
          />
        </div>
        <div className="px-5 pb-14 sm:px-6 md:px-10 md:pb-24 xl:px-12">
          <Reveal>
            <div ref={ref}>
              <div
                role="tablist"
                aria-label="What you can answer from the island"
                className="grid grid-cols-3 gap-2 md:gap-4"
              >
                {TABS.map((t, i) => {
                  const selected = i === active;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      id={`answer-tab-${t.id}`}
                      aria-selected={selected}
                      aria-controls="answer-panel"
                      onClick={() => {
                        setActive(i);
                        setAuto(false);
                      }}
                      className="group relative flex flex-col items-start gap-1.5 pt-3 pb-4 text-left"
                    >
                      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-white/10" />
                      <span
                        aria-hidden="true"
                        key={`${i}-${running}`}
                        className={cx(
                          "absolute inset-x-0 top-0 h-px origin-left bg-brand",
                          selected ? (running ? "answer-progress" : "") : "scale-x-0",
                        )}
                      />
                      <span
                        className={cx(
                          "font-display text-[15px] font-medium transition-colors duration-200 md:text-lg",
                          selected ? "text-ink" : "text-muted-foreground group-hover:text-ink/80",
                        )}
                      >
                        {t.label}
                      </span>
                      <span
                        className={cx(
                          "hidden text-sm leading-5 transition-colors duration-200 md:block",
                          selected ? "text-muted-foreground" : "text-muted-foreground/60",
                        )}
                      >
                        {t.caption}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-sm text-muted-foreground md:hidden">{TABS[active].caption}</p>

              <Wallpaper id="answer-panel" className="mt-5 h-[262px] sm:h-[400px] md:mt-6 md:h-[430px]" menuBar={false}>
                <div role="tabpanel" aria-labelledby={`answer-tab-${TABS[active].id}`} className="absolute inset-0">
                  <MenuBar />
                  <div className="pointer-events-none absolute inset-x-0 top-7 bottom-0 select-none">
                    <FitArt width={760} minScale={0.5}>
                      <div className="relative mt-9 h-[330px] w-[680px] self-start">
                        {TABS.map((t, i) => (
                          <div
                            key={t.id}
                            aria-hidden={i !== active}
                            className={cx(
                              "absolute top-0 left-0 transition-opacity duration-500 ease-out",
                              i === active ? "opacity-100" : "opacity-0",
                            )}
                          >
                            <Shot
                              name={t.shot}
                              alt={i === active ? t.alt : ""}
                              className="drop-shadow-[0_14px_30px_rgba(0,0,0,0.5)]"
                            />
                          </div>
                        ))}
                      </div>
                    </FitArt>
                  </div>
                </div>
              </Wallpaper>
            </div>
          </Reveal>
        </div>
      </Rail>
    </Section>
  );
}
