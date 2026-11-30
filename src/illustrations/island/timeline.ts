import type { IslandState } from "./metrics";

/** Everything the hero shows, as one state; the timeline patches it at absolute times. */
export type S = {
  island: IslandState;
  /** Characters of the prompt typed in the terminal. */
  typed: number;
  /** Lines of Claude's output shown in the terminal. */
  lines: number;
  cursor: { x: number; y: number };
  cursorOn: boolean;
  /** The pointer rests on Allow. */
  hot: boolean;
  down: boolean;
  /** Counts presses, so each one gets its own ring. */
  presses: number;
};

export const PROMPT = "fix the auth bug in middleware";

export const INITIAL: S = {
  island: { kind: "idle" },
  typed: 0,
  lines: 0,
  cursor: { x: 700, y: 440 },
  cursorOn: false,
  hot: false,
  down: false,
  presses: 0,
};

/** Finds a `data-cursor` element and returns a point on it in the stage's own coordinates. */
export type Env = {
  w: number;
  h: number;
  point: (name: string, fx?: number, fy?: number) => { x: number; y: number } | null;
};
type Patch = Partial<S> | ((env: Env | null, s: S) => Partial<S>);

/** The arrow's tip sits 2px inside the cursor's box. */
export const TIP = 2;
/** Matches the cursor's transition, so a press never starts before the cursor has arrived. */
export const MOVE_MS = 900;

const compact = (mood: "thinking" | "writing" | "done", text: string, bell = 0, sessions = 0): IslandState => ({
  kind: "compact",
  mood,
  text,
  bell,
  sessions,
});

const typed = PROMPT.split("").map((_, i): [number, Patch] => [1200 + i * 38, { typed: i + 1 }]);

/** About 16 seconds, absolute milliseconds. A patch may measure the live layout (the cursor target). */
export const TIMELINE: [number, Patch][] = [
  [0, (env) => ({ cursor: env ? { x: env.w * 0.76, y: env.h * 0.86 } : INITIAL.cursor })],
  // 1. The prompt goes in.
  ...typed,
  [2500, { typed: PROMPT.length + 1 }],
  // 2. The island wakes: Thinking, then Writing.
  [2600, { island: compact("thinking", "Thinking", 0, 1), lines: 1 }],
  [3800, { island: compact("writing", "Writing", 0, 1), lines: 2 }],
  // 3. A permission pops out; the cursor goes to Allow, rests, presses.
  [5000, { island: { kind: "permission" }, lines: 3, cursorOn: true }],
  [
    5250,
    (env) => {
      const p = env?.point("allow", 0.5, 0.55);
      return p ? { cursor: { x: p.x - TIP, y: p.y - TIP } } : {};
    },
  ],
  [5250 + MOVE_MS - 50, { hot: true }],
  [6600, (_e, s) => ({ down: true, presses: s.presses + 1 })],
  [6800, { down: false }],
  // 4. It folds back to Writing.
  [6900, { island: compact("writing", "Writing", 0, 1), lines: 4, hot: false, cursorOn: false }],
  // 5. Done, with a bell, and the completion card pops out.
  [8200, { island: compact("done", "Done", 1, 0), lines: 5 }],
  [8900, { island: { kind: "completion" } }],
  [11800, { island: compact("done", "Done", 1, 0) }],
  [13200, { island: compact("done", "Done", 0, 0) }],
  // 6. Quiet again.
  [14000, { island: { kind: "idle" } }],
  [14600, { typed: 0, lines: 0 }],
];
export const LOOP_MS = 16000;

/** The permission is on screen, the pointer resting on Allow. */
export const PERMISSION_MS = 6300;

/** The state at `t` ms: every patch up to then, in order (what a frozen frame or a resume shows). */
export function stateAt(t: number, env: Env | null): S {
  let s = INITIAL;
  for (const [ms, patch] of TIMELINE) {
    if (ms > t) continue;
    s = { ...s, ...(typeof patch === "function" ? patch(env, s) : patch) };
  }
  return s;
}

export const resolve = (patch: Patch, env: Env | null, s: S): Partial<S> =>
  typeof patch === "function" ? patch(env, s) : patch;
