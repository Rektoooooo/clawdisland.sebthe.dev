/**
 * A port of Sources/App/Mascot.swift: Clawd's 16 moods, his per-mood pose (`Clawd.pose`) and the small
 * LED glyph beside him (`ClawdGlyph.levels`). Times are in seconds; levels are 0 (off), 0...1 (a lit
 * LED) or -1 (an eye, drawn dark).
 */

export type MoodId =
  | "sleeping"
  | "idle"
  | "thinking"
  | "working"
  | "writing"
  | "waiting"
  | "asking"
  | "planning"
  | "done"
  | "limit"
  | "error"
  | "signIn"
  | "agents"
  | "compacting"
  | "searching"
  | "background";

export type Mood = { id: MoodId; label: string; detail: string; color: string };

/** Theme.swift's colours. */
export const COLORS = {
  sleep: "#9a9aa0",
  blue: "#0a84ff",
  orange: "#ff9f0a",
  coral: "#d97757",
  green: "#30d158",
  red: "#ff453a",
  limit: "#ffb340",
  agents: "#64d2ff",
  background: "#5e5ce6",
} as const;

export const MOODS: Mood[] = [
  { id: "sleeping", label: "Sleeping", detail: "Nothing running · slow breath, Zs", color: COLORS.sleep },
  { id: "idle", label: "Idle", detail: "Session open · glances around, stretches", color: COLORS.sleep },
  { id: "thinking", label: "Thinking", detail: "Prompt sent · head tilts, … dots", color: COLORS.blue },
  { id: "working", label: "Running", detail: "Tool running · walking, wave glyph", color: COLORS.blue },
  { id: "writing", label: "Writing", detail: "Editing files · arms typing, lines", color: COLORS.blue },
  { id: "waiting", label: "Needs permission", detail: "Allow/Deny · hops, waves, “!”", color: COLORS.orange },
  { id: "asking", label: "Asking", detail: "Question · tilted head, “?”", color: COLORS.coral },
  { id: "planning", label: "Plan ready", detail: "Plan to approve · nods, checklist", color: COLORS.coral },
  { id: "done", label: "Done", detail: "Turn finished · happy hop, ✓", color: COLORS.green },
  { id: "limit", label: "Usage limit", detail: "Rate limit · slumped, hourglass", color: COLORS.limit },
  { id: "error", label: "Error", detail: "API error · shakes, red “!”", color: COLORS.red },
  { id: "signIn", label: "Sign in", detail: "Signed out · lock", color: COLORS.orange },
  { id: "agents", label: "Agents", detail: "Subagents working · light blue, steady march", color: COLORS.agents },
  {
    id: "compacting",
    label: "Compacting",
    detail: "Context squeezed · squishes flat, springs back",
    color: COLORS.blue,
  },
  {
    id: "searching",
    label: "Searching",
    detail: "Reading, grepping, browsing · eyes look around, magnifier",
    color: COLORS.blue,
  },
  {
    id: "background",
    label: "Background",
    detail: "Background tasks · sits calmly, “>_” cursor",
    color: COLORS.background,
  },
];

export const MOOD_BY_ID = Object.fromEntries(MOODS.map((m) => [m.id, m])) as Record<MoodId, Mood>;

/** Clawd's 7×4 sprite: X is an LED, E an eye. */
export const CLAWD_BASE = [".X...X.", "XEXXXEX", "XXXXXXX", ".XX.XX."];

export type Pose = { levels: number[][]; dx: number; dy: number; tilt: number };

const frac = (v: number) => ((v % 1) + 1) % 1;

export function clawdPose(mood: MoodId, t: number): Pose {
  let rows = CLAWD_BASE.map((r) => r.split(""));
  let closed = false;
  let dx = 0;
  let dy = 0;
  let tilt = 0;
  const blink = t % 4 < 0.12;
  const cycle = (period: number) => frac(t / period);
  const step = (period: number) => Math.floor(t / period) % 2 === 1;

  switch (mood) {
    // Every mood keeps Clawd's black eyes; only the quick blink closes them.
    case "sleeping":
      dy = Math.sin((2 * Math.PI * t) / 2.8);
      break;
    case "idle": {
      // Awake with nothing to do (Sleeping is the slow breath and the Zs): over 6.4s he breathes,
      // glances to the left, then to the right, and has a little stretch, both arms up.
      const u = frac(t / 6.4) * 6.4;
      dy = Math.sin((2 * Math.PI * t) / 3.2) * 0.4;
      if (u >= 1.0 && u < 2.2) rows[1] = "EXXXEXX".split("");
      else if (u >= 3.0 && u < 4.2) rows[1] = "XXEXXXE".split("");
      else if (u >= 5.0 && u < 5.8) {
        rows[0][0] = "X";
        rows[0][6] = "X";
        rows[2][0] = ".";
        rows[2][6] = ".";
        dy = -0.6;
      }
      if (u >= 0.4 && u < 0.52) closed = true;
      break;
    }
    case "thinking":
      if (blink) closed = true;
      tilt = Math.sin((2 * Math.PI * t) / 2.6) * 4;
      break;
    case "working":
      if (step(0.22)) rows[3] = "XX...XX".split("");
      dy = step(0.22) ? -0.6 : 0;
      break;
    case "writing": {
      // Four keystrokes, left, right, left, right, 0.3s apart, then a pause with a blink.
      const u = t % 2.1;
      const beat = 0.3;
      if (u < 4 * beat && u % beat < beat / 2) {
        const side = Math.floor(u / beat) % 2 === 0 ? 0 : 6;
        rows[2][side] = ".";
        rows[3][side] = "X";
        dy = 0.5;
      } else if (u > 1.65 && u < 1.77) {
        closed = true;
      }
      break;
    }
    case "waiting": {
      const c = cycle(1.1);
      dy = c < 0.3 ? -Math.sin((c / 0.3) * Math.PI) * 2.5 : 0;
      if (step(0.3)) {
        rows[0][6] = "X";
        rows[2][6] = ".";
      }
      break;
    }
    case "asking":
      tilt = -6 + Math.sin((2 * Math.PI * t) / 2.2) * 2;
      if (blink) closed = true;
      break;
    case "planning":
      dy = cycle(1.4) < 0.18 ? 1 : 0;
      break;
    case "done": {
      if (blink) closed = true;
      const c = cycle(2.6);
      dy = c < 0.22 ? -Math.sin((c / 0.22) * Math.PI) * 2 : 0;
      break;
    }
    case "limit":
      dy = 1.2 + Math.sin((2 * Math.PI * t) / 3.2) * 0.4;
      rows[0] = ".......".split("");
      break;
    case "error":
      dx = cycle(2.2) < 0.25 ? Math.sin(t * 60) * 1.2 : 0;
      break;
    case "signIn":
      if (blink) closed = true;
      break;
    case "agents": {
      // A steady little march: the arms swing against the feet, with a soft bounce on each step.
      const left = step(0.4);
      if (left) {
        rows[0][0] = "X";
        rows[2][0] = ".";
        rows[3] = ".X..XX.".split("");
      } else {
        rows[0][6] = "X";
        rows[2][6] = ".";
        rows[3] = ".XX..X.".split("");
      }
      dy = left ? -0.5 : 0;
      if (blink) closed = true;
      break;
    }
    case "compacting": {
      // Squeezed flat and slowly let go, 1.6s a round: a quick squish (the ears and the feet fold into
      // the body, which spreads wide and short), a hold, then a spring back in two steps with a small
      // rebound. The eyes stay on the body's top row throughout.
      const c = cycle(1.6);
      if (c < 0.08) dy = 0;
      else if (c < 0.42) {
        rows = [".......", ".......", "XEXXXEX", "XXXXXXX"].map((r) => r.split(""));
        dy = 0.3;
      } else if (c < 0.62) {
        rows = [".......", "XEXXXEX", "XXXXXXX", ".XX.XX."].map((r) => r.split(""));
        dy = 0.2;
      } else if (c < 0.74) dy = -0.6;
      if (blink) closed = true;
      break;
    }
    case "searching": {
      // A look every 0.9s: left, back to the middle, right, middle. The eyes move one cell and Clawd
      // leans a little into it.
      const look = Math.floor(t / 0.9) % 4;
      if (look === 0) {
        rows[1] = "EXXXEXX".split("");
        tilt = -3;
        dx = -0.4;
      } else if (look === 2) {
        rows[1] = "XXEXXXE".split("");
        tilt = 3;
        dx = 0.4;
      }
      if (blink) closed = true;
      break;
    }
    case "background":
      // Sits calmly: feet tucked under, a slow breath. Nothing hurries him.
      rows[3] = ".XXXXX.".split("");
      dy = 0.5 + Math.sin((2 * Math.PI * t) / 3.0) * 0.4;
      if (blink) closed = true;
      break;
  }

  const levels = rows.map((row) => row.map((ch) => (ch === "X" ? 1 : ch === "E" ? (closed ? 1 : -1) : 0)));
  return { levels, dx, dy, tilt };
}

const grid = (rows: string[], lit: number | ((r: number, c: number) => number) = 1) =>
  rows.map((row, r) => row.split("").map((ch, c) => (ch === "X" ? (typeof lit === "number" ? lit : lit(r, c)) : 0)));

/** The glyph's LED levels at time `t`, or null when the mood has none (sleeping, idle). */
export function glyphLevels(mood: MoodId, t: number): number[][] | null {
  const cycle = (period: number) => frac(t / period);
  switch (mood) {
    case "sleeping":
    case "idle":
      return null;
    case "thinking":
      // "…": three dots lighting in turn, on the middle rows of a 5×4 cell.
      return [0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3, 4].map((c) => {
          if (!(r === 2 && c % 2 === 0)) return 0;
          const i = c / 2;
          return 0.25 + 0.75 * Math.max(0, Math.sin(2 * Math.PI * (t / 1.2 - i * 0.22)));
        }),
      );
    case "working":
      return [0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3].map((c) => {
          const corner = (r === 0 || r === 3) && (c === 0 || c === 3);
          return corner ? 0 : 0.35 + 0.65 * Math.max(0, Math.sin((2 * Math.PI * t) / 0.9 - (r + c) * 0.6));
        }),
      );
    case "writing": {
      // Lines of text being written, left to right, line by line.
      const lengths = [4, 3, 4, 2];
      const progress = cycle(2.0) * 13;
      return lengths.map((len, r) =>
        [0, 1, 2, 3].map((c) => {
          if (c >= len) return 0;
          const index = lengths.slice(0, r).reduce((a, b) => a + b, 0) + c;
          return index < progress ? 1 : 0.15;
        }),
      );
    }
    case "waiting": {
      const pulse = 0.55 + 0.45 * Math.cos((2 * Math.PI * t) / 0.8);
      return [[pulse], [pulse], [0], [pulse]];
    }
    case "asking": {
      const pulse = 0.6 + 0.4 * Math.cos((2 * Math.PI * t) / 1.0);
      return grid(["XXX", "..X", ".X.", "...", ".X."], pulse);
    }
    case "planning": {
      // A checklist: the items get ticked one after another.
      const ticks = Math.floor(cycle(2.4) * 5);
      return [0, 1, 2, 3].map((r) => [r < ticks ? 1 : 0.25, 0, 1, r === 3 ? 0.5 : 1]);
    }
    case "done":
      return grid(["....X", "...X.", "X.X..", ".X..."]);
    case "limit": {
      // Hourglass: sand drains from the top bulb to the bottom one, a grain falling between.
      const c = cycle(2.0);
      const top = 0.2 + 0.8 * (1 - c);
      const bottom = 0.2 + 0.8 * c;
      const grain = c > 0.1 && c < 0.9 ? 1 : 0.15;
      return [
        [1, 1, 1],
        [0, top, 0],
        [0, grain, 0],
        [0, bottom, 0],
        [1, 1, 1],
      ];
    }
    case "error": {
      const flicker = Math.floor(t * 8) % 7 === 0 ? 0.3 : 1;
      return [[flicker], [flicker], [0], [flicker]];
    }
    case "signIn":
      return grid([".X.", "X.X", "XXX", "XXX"]);
    case "agents": {
      // A little tree of agents: the trunk stays lit, the three leaves take turns.
      const leaf = (i: number) => 0.3 + 0.7 * Math.max(0, Math.sin(2 * Math.PI * (t / 2.0 - i * 0.2)));
      return [
        [0, 0, 1, 0, 0],
        [0, 1, 1, 1, 0],
        [leaf(0), 0, leaf(1), 0, leaf(2)],
        [leaf(0), 0, leaf(1), 0, leaf(2)],
      ];
    }
    case "compacting": {
      // Two chevrons pressing in from the sides ("><"), in step with Clawd's squish (1.6s): dim while he
      // is let go, bright, with a spark between them, while he is flat.
      const c = cycle(1.6);
      const press = c < 0.08 ? c / 0.08 : c < 0.42 ? 1 : c < 0.74 ? 1 - (c - 0.42) / 0.32 : 0;
      const a = 0.3 + 0.7 * press;
      const spark = press > 0.8 ? 1 : 0;
      return [
        [a, 0, 0, 0, a],
        [0, a, spark, a, 0],
        [0, a, spark, a, 0],
        [a, 0, 0, 0, a],
      ];
    }
    case "searching": {
      // A magnifying glass; a glint moves around the lens with each look (0.9s).
      const glint = Math.floor(t / 0.9) % 4;
      const lens = [
        [1, 1],
        [1, 2],
        [2, 2],
        [2, 1],
      ];
      const rows = [
        [0, 1, 1, 0, 0],
        [1, 0, 0, 1, 0],
        [1, 0, 0, 1, 0],
        [0, 1, 1, 1, 0],
        [0, 0, 0, 0, 1],
      ];
      rows[lens[glint][0]][lens[glint][1]] = 0.55;
      return rows;
    }
    case "background": {
      // ">_": the prompt stays lit and the cursor blinks once a second.
      const cursor = Math.floor(t / 0.5) % 2 === 0 ? 1 : 0.1;
      return [
        [1, 0, 0, 0, 0],
        [0, 1, 0, 0, 0],
        [1, 0, 0, 0, 0],
        [0, 0, cursor, cursor, cursor],
      ];
    }
  }
}

/** Two LED "z"s: a real Z diagonal on a 4×4 cell. */
export const SLEEP_Z = [
  [1, 1, 1, 1],
  [0, 0, 1, 0],
  [0, 1, 0, 0],
  [1, 1, 1, 1],
];

/** How long Clawd takes to light up at launch (seconds). */
export const BOOT_DURATION = 0.42;

/**
 * `Clawd.booting`: the LEDs lit `elapsed` seconds into booting, in a fixed scattered order, the eyes last.
 */
export function booting(levels: number[][], elapsed: number): number[][] {
  const k = Math.min(Math.max(elapsed / BOOT_DURATION, 0), 1);
  if (k >= 1) return levels;
  const cells: { r: number; c: number }[] = [];
  levels.forEach((row, r) => row.forEach((v, c) => v > 0 && cells.push({ r, c })));
  const key = (c: { r: number; c: number }) => ((c.r * 7 + c.c) * 11) % 29;
  const order = cells.sort((a, b) => key(a) - key(b));
  const lit = Math.floor(order.length * k);
  // Eyes open only at the end.
  const out = levels.map((row) => row.map((v) => (v < 0 && k > 0.85 ? v : 0)));
  order.slice(0, lit).forEach((c) => (out[c.r][c.c] = levels[c.r][c.c]));
  return out;
}
