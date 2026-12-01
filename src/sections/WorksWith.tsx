import { useCallback, useRef, useState } from "react";
import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader, Sym } from "../components/typography";
import { Stage, fit, useScene } from "./details/kit";
import { APPS, OTHERS } from "./works/apps";
import { JUMP_MS, JumpScene, LANDED_MS, SCENE_H, SCENE_W } from "./works/JumpScene";
import "./works/works.css";

/** `?works=<app id>` (and `&wt=<ms>`) freezes the scene on one app: screenshots. */
function frozenFromUrl(): { pick: number; t: number } | null {
  if (typeof window === "undefined") return null;
  const q = new URLSearchParams(window.location.search);
  const pick = APPS.findIndex((a) => a.id === q.get("works"));
  if (pick < 0) return null;
  const t = Number(q.get("wt"));
  return { pick, t: q.has("wt") && Number.isFinite(t) ? t : LANDED_MS };
}

/**
 * Where a click on a session (or ⌃G ↩) lands, per app. The list says it for every app; beside it a
 * scene plays the jump into the selected one, and the list steps through them on its own until you
 * pick one. Only what was tested reads as supported: the rest sit apart, marked "not tested yet".
 */
export function WorksWith() {
  const frozen = useRef(frozenFromUrl()).current;
  const { ref, on, reduced, width } = useScene();
  const [pick, setPick] = useState(frozen?.pick ?? 0);
  /** Steps through the apps until a click picks one. */
  const [auto, setAuto] = useState(true);
  /** Bumped to replay the picked app's jump. */
  const [run, setRun] = useState(0);
  const still = frozen !== null || reduced;
  const playing = auto && !still;

  const next = useCallback(() => {
    if (auto) setPick((p) => (p + 1) % APPS.length);
    else setRun((r) => r + 1);
  }, [auto]);
  const choose = (i: number) => {
    setAuto(false);
    setPick(i);
    setRun((r) => r + 1);
  };

  // Fitted to the part that matters (the island and the window it opens), so on a phone the scene is
  // larger and the browser on its left is cut off; `shift` keeps its right edge in view.
  const scale = fit(width, SCENE_W - 60, 1.22, 0.6);
  const shift = Math.min(0, width / 2 - (SCENE_W * scale) / 2 - 6);
  const app = APPS[pick];

  return (
    <Section id="works-with">
      <Rail pad="none">
        <div className={cx(headerPad, "py-14 sm:py-16 md:py-24")}>
          <SectionHeader
            eyebrow="Works with"
            title="Wherever Claude Code runs."
            lead={
              <>
                Status, moods, permissions, questions and plans come from Claude Code&apos;s hooks, so they work in any
                terminal. What differs is where a click on a session (or <Sym>⌃</Sym>G) takes you.
              </>
            }
          />
          <Reveal className="mt-10 md:mt-14">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-10 xl:gap-14">
              {/* The jump. On a phone it comes first, above the list that drives it. */}
              <div className="lg:order-2">
                <div className="rounded-2xl border border-white/8 bg-surface p-2.5">
                  <Stage tint="coral" stageRef={ref} style={{ height: Math.round(SCENE_H * scale) }}>
                    <JumpScene
                      key={`${pick}:${run}`}
                      app={app.id}
                      scale={scale}
                      shift={shift}
                      on={on}
                      frozen={still ? (frozen?.t ?? LANDED_MS) : null}
                      onDone={next}
                    />
                  </Stage>
                  {/* Which app the scene shows (the list says it for screen readers). Every caption sits in
                      the same cell, only the picked one visible, so the card keeps the tallest one's height
                      and the list under it on a phone never moves while it cycles. */}
                  <div aria-hidden="true" className="grid px-1.5 pt-2.5 pb-0.5 text-[13px] leading-5">
                    {APPS.map((a, i) => (
                      <p
                        key={a.id}
                        className={cx("col-start-1 row-start-1 flex items-start gap-2", i !== pick && "invisible")}
                      >
                        <img src={a.icon} alt="" width={20} height={20} className="size-5 shrink-0" draggable={false} />
                        <span className="shrink-0 font-medium text-ink/90">{a.short}</span>
                        <span className="min-w-0 text-muted-foreground">{a.lands}</span>
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:order-1">
                <ul className="flex flex-col gap-1">
                  {APPS.map((a, i) => {
                    const sel = i === pick;
                    return (
                      <li key={a.id}>
                        <button
                          type="button"
                          aria-pressed={sel}
                          onClick={() => choose(i)}
                          className={cx(
                            "relative flex w-full cursor-pointer items-center gap-3.5 overflow-hidden rounded-xl px-3 py-2.5 text-left transition-colors duration-200",
                            sel ? "bg-white/[0.06] ring-1 ring-white/10" : "hover:bg-white/[0.03]",
                          )}
                        >
                          <img
                            src={a.icon}
                            alt=""
                            width={40}
                            height={40}
                            className="size-10 shrink-0"
                            draggable={false}
                          />
                          <span className="min-w-0 flex-1">
                            <span className={cx("block text-[15px] leading-6", sel ? "text-ink" : "text-ink/85")}>
                              {a.name}
                            </span>
                            <span
                              className={cx(
                                "block text-[14px] leading-5",
                                a.exact ? "text-ink/60" : "text-muted-foreground",
                              )}
                            >
                              {a.lands}
                            </span>
                          </span>
                          {sel && playing && (
                            <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-px overflow-hidden">
                              <span
                                key={`${pick}:${run}`}
                                className="works-progress block h-full bg-brand/70"
                                style={{
                                  animationDuration: `${JUMP_MS}ms`,
                                  animationPlayState: on ? "running" : "paused",
                                }}
                              />
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
            {/* Untested: apart from the list and the scene, smaller, and marked. */}
            <div className="mt-6 flex flex-col gap-3 rounded-xl border border-dashed border-white/10 px-4 py-4 lg:flex-row lg:items-center lg:gap-6">
              <div className="flex shrink-0 flex-wrap gap-1.5" aria-hidden="true">
                {OTHERS.icons.map((o) => (
                  <img
                    key={o.name}
                    src={o.icon}
                    alt=""
                    title={o.name}
                    width={28}
                    height={28}
                    className="size-7 opacity-75"
                    draggable={false}
                  />
                ))}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] leading-6 text-ink/60">{OTHERS.name}</p>
                <p className="text-[13px] leading-5 text-muted-foreground">{OTHERS.also}</p>
              </div>
              <p className="inline-flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1.5 text-[14px] leading-5 text-muted-foreground">
                {OTHERS.lands}
                <span className="inline-flex h-5 items-center rounded-md border border-white/12 px-1.5 text-[11.5px] leading-none whitespace-nowrap text-ink/70">
                  not tested yet
                </span>
              </p>
            </div>

            <p className="mt-4 px-1 text-sm text-muted-foreground">
              The first jump into Terminal, iTerm2 or Ghostty asks macOS for permission to control that app.
            </p>
          </Reveal>
        </div>
      </Rail>
    </Section>
  );
}
