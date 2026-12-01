import { Check, FileText, FolderClosed, LoaderCircle, Plug } from "lucide-react";
import { useTimeline, type Timeline } from "../../lib/useTimeline";
import { ActionButton, Starburst, T } from "../../illustrations/island/parts";
import { Arrow } from "../../illustrations/Cursor";
import { cx } from "../../components/layout";
import { Stage, Tile, useScene } from "../details/kit";

/** The proof tiles are shorter than the Details ones: the room above is the picture, these back it up. */
const STAGE_H = 156;
/**
 * Three across on a laptop leaves each stage under 300px: the scenes then drop their side notes, wrap,
 * or scale, and the stages grow a little so the wrapped lines still fit. Every tile in a row is as wide
 * as the others, so they all switch together.
 */
const NARROW = 300;
const stageStyle = (width: number) => ({ height: width > 0 && width < NARROW ? STAGE_H + 16 : STAGE_H });

/* ---- Runs locally: the folder the island keeps its files in ----------------------------------- */

type F = { sock: boolean; saved: boolean };
/** A hook event lands on the socket, then the session list is saved. */
const FOLDER: Timeline<F> = [
  [300, { sock: true }],
  [800, { sock: false }],
  [1000, { saved: true }],
  [1700, { saved: false }],
];

const FILES = [
  { name: "island.sock", what: "hooks talk here", icon: Plug, key: "sock" as const },
  { name: "sessions.json", what: "your sessions", icon: FileText, key: "saved" as const },
  { name: "statusline.json", what: "status line", icon: FileText, key: null },
];

function LocalTile() {
  const { ref, on, reduced, width } = useScene();
  const narrow = width > 0 && width < NARROW;
  const s = useTimeline<F>({
    timeline: FOLDER,
    initial: { sock: false, saved: false },
    loopFrom: 0,
    loopMs: 2600,
    visible: on,
    frozen: reduced ? 1200 : null,
  });
  return (
    <Tile
      title="Runs locally"
      text="Hooks talk to the island over a Unix socket. Your session list is kept in sessions.json, on your Mac, and never leaves it."
      stage={
        <Stage tint="green" stageRef={ref} style={stageStyle(width)}>
          <div
            className={cx(
              "absolute inset-y-0 left-1/2 flex w-full max-w-[400px] -translate-x-1/2 flex-col justify-center",
              narrow ? "px-4" : "px-5 sm:px-6",
            )}
          >
            <div className="flex min-w-0 items-center gap-2 text-[13px]">
              <FolderClosed className="size-4 shrink-0 text-[#64d2ff]" strokeWidth={1.75} />
              <span className="font-medium text-ink/90">ClawdIsland</span>
              {!narrow && <span className="truncate text-[11.5px] text-white/40">in Application Support</span>}
            </div>
            <ul className="mt-2.5 ml-[7.5px] flex flex-col gap-[7px] border-l border-white/10 pl-4">
              {FILES.map((f) => {
                const lit = f.key !== null && s[f.key];
                return (
                  <li key={f.name} className="flex min-w-0 items-center gap-2">
                    <f.icon className="size-[13px] shrink-0 text-white/45" strokeWidth={1.75} />
                    <span className="shrink-0 font-system-mono text-[12px] text-ink/85">{f.name}</span>
                    <span
                      className="size-1.5 shrink-0 rounded-full transition-[background-color,box-shadow] duration-200"
                      style={{
                        background: lit ? (f.key === "sock" ? T.blue : T.green) : "rgb(255 255 255 / 0.12)",
                        boxShadow: lit ? `0 0 7px ${f.key === "sock" ? T.blue : T.green}` : "none",
                      }}
                    />
                    {width >= 270 || width === 0 ? (
                      <span className="truncate text-[11.5px] text-white/40">{f.what}</span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        </Stage>
      }
    />
  );
}

/* ---- Usage limits: where the numbers come from ------------------------------------------------- */

type U = { asking: boolean };
/** It asks, reads the report, and waits for the next round (every 3 minutes in the app). */
const ASK: Timeline<U> = [
  [0, { asking: true }],
  [1300, { asking: false }],
];

const NEVER = ["No model call", "Nothing counted against your limits", "Your sign-in never read, stored or sent"];

function UsageSourceTile() {
  const { ref, on, reduced, width } = useScene();
  const narrow = width > 0 && width < NARROW;
  // The answer, as much as fits: the numbers, or a word, or just the tick.
  const room = width === 0 || width >= 330 ? "numbers" : width >= 280 ? "word" : "tick";
  const s = useTimeline<U>({
    timeline: ASK,
    initial: { asking: true },
    loopFrom: 0,
    loopMs: 5200,
    visible: on,
    frozen: reduced ? 2000 : null,
  });
  return (
    <Tile
      title="Usage limits, from Claude Code"
      text="Every 3 minutes it asks your installed claude, hidden, and reads the usage report it answers with. Claude Code uses its own sign-in."
      stage={
        <Stage tint="green" stageRef={ref} style={stageStyle(width)}>
          <div
            className={cx(
              "absolute inset-y-0 left-1/2 flex w-full max-w-[400px] -translate-x-1/2 flex-col justify-center gap-3",
              narrow ? "px-4" : "px-5 sm:px-6",
            )}
          >
            <div
              className="flex h-9 min-w-0 items-center gap-2 rounded-lg px-3"
              style={{ background: T.codeBox, boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.08)" }}
            >
              <Starburst size={13} />
              <span className="shrink-0 font-system-mono text-[12.5px] text-ink/90">claude -p /usage</span>
              <span className="ml-auto flex min-w-0 items-center gap-1.5 text-[11.5px] whitespace-nowrap">
                {s.asking ? (
                  <>
                    <LoaderCircle className="size-3 shrink-0 text-white/45 motion-safe:animate-spin" />
                    {room !== "tick" && <span className="text-white/45">asking</span>}
                  </>
                ) : (
                  <>
                    <Check className="size-3 shrink-0" style={{ color: T.usageOK }} strokeWidth={2.5} />
                    {room !== "tick" && (
                      <span className="font-system-mono" style={{ color: T.usageLabel }}>
                        {room === "numbers" ? "5h 42% · 7d 18%" : "read"}
                      </span>
                    )}
                  </>
                )}
              </span>
            </div>
            <ul className="flex flex-col gap-1.5">
              {NEVER.map((n) => (
                <li key={n} className="flex min-w-0 items-start gap-2 text-[12.5px] leading-[17px] text-ink/75">
                  <Check className="mt-px size-3.5 shrink-0" style={{ color: T.usageOK }} strokeWidth={2.25} />
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          </div>
        </Stage>
      }
    />
  );
}

/* ---- Accessibility: one press, the one you clicked --------------------------------------------- */

type A = { at: "rest" | "button"; down: boolean; pressed: boolean; note: boolean };
/** The pointer clicks the suggested next step; the island presses that button in Claude, and says so. */
const PRESS: Timeline<A> = [
  [500, { at: "button" }],
  [1450, { down: true }],
  [1600, { down: false, pressed: true }],
  [1750, { note: true }],
  [3900, { note: false, at: "rest" }],
  [4300, { pressed: false }],
];

/** The island's next-step choices (NextStepChoices), drawn in points inside a fixed box. */
const BOX = { w: 248, h: 124 };
const PANEL = { x: 0, y: 0, w: 248, pad: 14 };
/** The suggested choice's centre: the first of two equal buttons, 10pt apart. */
const BUTTON = { x: PANEL.pad + (PANEL.w - 2 * PANEL.pad - 10) / 4, y: PANEL.pad + 17 + 8 + 15 };

function AccessibilityTile() {
  const { ref, on, reduced, width } = useScene();
  const scale = width > 0 ? Math.min(1, (width - 20) / BOX.w) : 1;
  const s = useTimeline<A>({
    timeline: PRESS,
    initial: { at: "rest", down: false, pressed: false, note: false },
    loopFrom: 0,
    loopMs: 5600,
    visible: on,
    frozen: reduced ? 2400 : null,
  });
  const at = s.at === "button" ? { x: BUTTON.x - 2, y: BUTTON.y - 3 } : { x: BOX.w - 18, y: BOX.h - 10 };
  return (
    <Tile
      title="Accessibility, only when you act"
      text="Only to press the next-step choice you click, or to open your session in the Claude app. Nothing else."
      stage={
        <Stage tint="green" stageRef={ref} style={stageStyle(width)}>
          <div
            className="absolute top-1/2 left-1/2"
            style={{
              width: BOX.w,
              height: BOX.h,
              marginLeft: -BOX.w / 2,
              marginTop: -BOX.h / 2 + 4,
              transform: scale < 1 ? `scale(${scale})` : undefined,
            }}
          >
            {/* The island's part: its black glass, the ask, the two buttons. */}
            <div
              className="absolute rounded-[16px] bg-black"
              style={{
                left: PANEL.x,
                top: PANEL.y,
                width: PANEL.w,
                padding: PANEL.pad,
                boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.08)",
              }}
            >
              <div className="text-[12.5px] leading-[17px] font-medium" style={{ color: T.textPrimary }}>
                Run the tests now?
              </div>
              <div
                className="mt-2 flex gap-[10px] transition-opacity duration-200"
                style={{ opacity: s.pressed ? 0.6 : 1 }}
              >
                <ActionButton label="Run tests" hint="" primary down={s.down} />
                <ActionButton label="Not now" hint="" />
              </div>
            </div>
            {/* What happened, outside the island: the one button it pressed in Claude. */}
            <p
              className={cx(
                "absolute inset-x-0 flex items-center justify-center gap-1.5 text-[11.5px] whitespace-nowrap text-white/60 transition-opacity duration-300",
                s.note ? "opacity-100" : "opacity-0",
              )}
              style={{ top: 92 }}
            >
              <Check className="size-3 shrink-0" style={{ color: T.usageOK }} strokeWidth={2.5} />
              Pressed “Run tests” in the Claude app
            </p>
            <div
              className="pointer-events-none absolute top-0 left-0"
              style={{
                transform: `translate(${at.x}px, ${at.y}px)`,
                opacity: s.at === "rest" ? 0.55 : 1,
                transition: reduced ? "none" : "transform 760ms cubic-bezier(0.45, 0, 0.2, 1), opacity 300ms",
              }}
            >
              <Arrow down={s.down} />
            </div>
          </div>
        </Stage>
      }
    />
  );
}

/** The three facts, each with a small scene that shows it. */
export function Proofs() {
  return (
    <ul className="grid gap-3 md:gap-4 lg:grid-cols-3">
      {[LocalTile, UsageSourceTile, AccessibilityTile].map((Scene, i) => (
        <li key={i} className="flex">
          <Scene />
        </li>
      ))}
    </ul>
  );
}
