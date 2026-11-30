import { ledNow } from "../../components/led";
import type { Glow, IslandState } from "./metrics";

export type Caption = { text: string; tone: Exclude<Glow, "none"> };

/** Everything the hero shows, as one state; the timeline patches it at absolute times. */
export type S = {
  island: IslandState;
  /** Counts attention bounces. */
  bounce: number;
  /** Where the pointer is: parked, or on the Allow button. */
  cursorAt: "rest" | "allow";
  cursorOn: boolean;
  /** The pointer rests on Allow. */
  hot: boolean;
  down: boolean;
  /** Counts presses, so each one gets its own ring. */
  presses: number;
  /** The line under the screen: what is happening, and why the island changed. */
  caption: Caption | null;
  /** When Clawd's LEDs start lighting (LED clock, seconds). */
  bootAt?: number;
};

export const INITIAL: S = {
  island: { kind: "hidden" },
  bounce: 0,
  cursorAt: "rest",
  cursorOn: false,
  hot: false,
  down: false,
  presses: 0,
  caption: null,
};

/** What a patch may need to know: the LED clock at the moment it fires (frozen frames know it too). */
export type Env = { now: number };
type Patch = Partial<S> | ((env: Env, s: S) => Partial<S>);

/** Matches the cursor's transition, so a press never starts before the cursor has arrived. */
export const MOVE_MS = 1000;
/** Clawd's LEDs wait for the shape to start growing (Theme.Motion.bootDelay). */
const BOOT_DELAY = 0.16;

const compact = (mood: "thinking" | "writing" | "done", text: string, bell = 0, sessions = 0): IslandState => ({
  kind: "compact",
  mood,
  text,
  bell,
  sessions,
});
const bounce = (s: S) => ({ bounce: s.bounce + 1 });

/** The loop starts once the island has booted and sleeps: a moment before the first patch of the story. */
const L = 2600;
export const LOOP_FROM = L - 1;

/** Absolute milliseconds: the launch (once), then the story (looped, ~18s). */
export const TIMELINE: [number, Patch][] = [
  // Launch: the camera alone, then the island pops out of it and Clawd's LEDs light up one by one.
  [0, { island: { kind: "hidden" } }],
  [900, (env) => ({ island: { kind: "idle" }, bootAt: env.now + BOOT_DELAY })],
  // Sleeping → Thinking → Writing.
  [L, { island: compact("thinking", "Thinking", 0, 1), caption: { text: "Claude is thinking…", tone: "blue" } }],
  [L + 1900, { island: compact("writing", "Writing", 0, 1), caption: { text: "Writing middleware.ts", tone: "blue" } }],
  // A permission pops out (the island bounces); the cursor goes to Allow, rests, presses.
  [
    L + 4200,
    (_e, s) => ({
      island: { kind: "permission" },
      ...bounce(s),
      cursorOn: true,
      caption: { text: "Claude needs your permission", tone: "coral" },
    }),
  ],
  [L + 4500, { cursorAt: "allow" }],
  [L + 4500 + MOVE_MS - 50, { hot: true }],
  [L + 6000, (_e, s) => ({ down: true, presses: s.presses + 1, caption: { text: "You allowed it", tone: "green" } })],
  [L + 6200, { down: false }],
  // It folds back to Writing.
  [L + 6350, { island: compact("writing", "Writing", 0, 1), hot: false, cursorOn: false }],
  // Done, with a bell, and the completion card pops out.
  [
    L + 8200,
    (_e, s) => ({
      island: compact("done", "Done", 1, 1),
      ...bounce(s),
      caption: { text: "Done · all 8 tests pass", tone: "green" },
    }),
  ],
  [L + 9300, { island: { kind: "completion" } }],
  [L + 13300, { island: compact("done", "Done", 1, 1) }],
  [L + 14500, { island: compact("done", "Done", 0, 0) }],
  // Quiet again.
  [L + 15300, { island: { kind: "idle" }, caption: { text: "Asleep until the next prompt", tone: "gray" } }],
];
export const LOOP_MS = L + 18200;

/** The permission is on screen, the pointer resting on Allow. */
export const PERMISSION_MS = L + 5600;

/** The state at `t` ms: every patch up to then, in order (what a frozen frame or a resume shows). */
export function stateAt(t: number): S {
  let s = INITIAL;
  for (const [ms, patch] of TIMELINE) {
    if (ms > t) continue;
    s = { ...s, ...(typeof patch === "function" ? patch({ now: ms / 1000 }, s) : patch) };
  }
  return s;
}

/** A patch's changes, with the live LED clock. */
export const resolve = (patch: Patch, s: S): Partial<S> =>
  typeof patch === "function" ? patch({ now: ledNow() }, s) : patch;
