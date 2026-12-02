import { useCallback, useRef, useState, type ReactNode } from "react";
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

type App = (typeof APPS)[number];

/** An icon button and the gap after it, in px: where the highlight slides to. */
const ICON = 48;
const GAP = 8;

/** One line under a group's icons. Every line sits in the same cell, only one shown, so the group
 * keeps the tallest line's height and nothing below it moves while the list cycles. */
function Line({ shown, children }: { shown: boolean; children: ReactNode }) {
  return (
    <p
      aria-hidden={!shown}
      className={cx(
        "col-start-1 row-start-1 flex flex-col transition-[opacity,translate] duration-300 ease-out-soft motion-reduce:transition-none",
        shown ? "opacity-100" : "pointer-events-none opacity-0",
      )}
      style={{ translate: shown ? "0 0" : "0 4px" }}
    >
      {children}
    </p>
  );
}

/**
 * One group, by where a click on a session lands: its apps as a row of icons, a highlight that
 * slides to the picked one (with its timer while the list plays on its own), and a line under them
 * that switches to where that app lands. With none of its apps picked, the line names them all.
 * `others` are apps the scene doesn't draw: shown after a divider, not pickable.
 */
function Group({
  title,
  summary,
  members,
  pick,
  onPick,
  timer,
  others = [],
}: {
  title: string;
  summary: string;
  members: { a: App; i: number }[];
  pick: number;
  onPick: (i: number) => void;
  timer: ReactNode;
  others?: { name: string; icon: string }[];
}) {
  const at = members.findIndex((m) => m.i === pick);
  return (
    <div>
      <p className="pb-2.5 text-[13px] leading-5 font-medium text-muted-foreground">{title}</p>
      <div className="flex items-center">
        <div className="relative flex" style={{ gap: GAP }}>
          <span
            aria-hidden="true"
            className="absolute top-0 left-0 overflow-hidden rounded-xl bg-white/[0.07] ring-1 ring-white/10 transition-[transform,opacity] duration-500 ease-out-soft motion-reduce:transition-none"
            style={{
              width: ICON,
              height: ICON,
              transform: `translateX(${Math.max(at, 0) * (ICON + GAP)}px)`,
              opacity: at < 0 ? 0 : 1,
            }}
          >
            {at >= 0 && timer}
          </span>
          {members.map(({ a, i }) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={i === pick}
              aria-label={`${a.name}: ${a.lands}`}
              title={a.name}
              onClick={() => onPick(i)}
              className="group relative grid cursor-pointer place-items-center rounded-xl"
              style={{ width: ICON, height: ICON }}
            >
              <img
                src={a.icon}
                alt=""
                width={36}
                height={36}
                draggable={false}
                className={cx(
                  "size-9 transition-[opacity,scale] duration-300 ease-out-soft",
                  i === pick ? "scale-110 opacity-100" : "opacity-60 group-hover:opacity-90",
                )}
              />
            </button>
          ))}
        </div>
        {others.length > 0 && (
          <>
            <span aria-hidden="true" className="mx-3 h-6 w-px shrink-0 bg-white/10" />
            <div className="flex gap-1.5">
              {others.map((o) => (
                <img
                  key={o.name}
                  src={o.icon}
                  alt={o.name}
                  title={o.name}
                  width={32}
                  height={32}
                  className="size-8 opacity-60"
                  draggable={false}
                />
              ))}
            </div>
          </>
        )}
      </div>
      <div className="mt-2.5 grid text-[14px] leading-5">
        <Line shown={at < 0}>
          <span className="text-muted-foreground">{summary}</span>
        </Line>
        {members.map(({ a, i }) => (
          <Line key={a.id} shown={i === pick}>
            <span className="text-ink">{a.name}</span>
            <span className="text-muted-foreground">{a.lands}</span>
          </Line>
        ))}
      </div>
    </div>
  );
}

/**
 * Where a click on a session (or ⌃G ↩) lands, per app: two rows of icons, grouped by where a click
 * lands (the exact session, or just the app), each with a line that says it for the picked one. Beside
 * them a scene plays the jump into the picked app, and the icons step through on their own until you
 * pick one.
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
  const exact = APPS.flatMap((a, i) => (a.exact ? [{ a, i }] : []));
  const forward = APPS.flatMap((a, i) => (a.exact ? [] : [{ a, i }]));
  // The picked app's timer, filling once per jump while the icons step through on their own.
  const timer = playing && (
    <span className="absolute inset-x-2.5 bottom-1 h-[2px] overflow-hidden rounded-full">
      <span
        key={`${pick}:${run}`}
        className="works-progress block h-full bg-brand/80"
        style={{ animationDuration: `${JUMP_MS}ms`, animationPlayState: on ? "running" : "paused" }}
      />
    </span>
  );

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
                </div>
              </div>

              <div className="flex flex-col gap-7 lg:order-1 lg:self-center">
                <Group
                  title="Opens the exact session"
                  summary="Terminal, iTerm2, Ghostty, tmux, VS Code and the Claude app"
                  members={exact}
                  pick={pick}
                  onPick={choose}
                  timer={timer}
                />
                <Group
                  title="Brings the app forward"
                  summary={`Warp, ${OTHERS.also}`}
                  members={forward}
                  pick={pick}
                  onPick={choose}
                  timer={timer}
                  others={OTHERS.icons}
                />
              </div>
            </div>

            <p className="mt-8 px-1 text-sm text-muted-foreground lg:mt-6">
              The first jump into Terminal, iTerm2 or Ghostty asks macOS for permission to control that app. VS Code
              needs its switch on in Settings › Integrations, and its first jump asks to let Clawd Island&apos;s
              extension open a link: tick &ldquo;Do not ask me again&rdquo;.
            </p>
          </Reveal>
        </div>
      </Rail>
    </Section>
  );
}
