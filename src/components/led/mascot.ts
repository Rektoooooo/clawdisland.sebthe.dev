/**
 * A port of Sources/App/Mascot.swift: Clawd's 23 moods, his per-mood pose (`Clawd.pose`) and the small
 * LED glyph beside him (`ClawdGlyph.levels`). Times are in seconds; levels are 0 (off), 0...1 (a lit
 * LED) or -1 (a dark cell: an eye, or a cut-out in a glyph).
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
  | "usageWarning"
  | "refill"
  | "error"
  | "signIn"
  | "billing"
  | "agents"
  | "compacting"
  | "searching"
  | "background"
  | "contextFull"
  | "paste"
  | "lowBattery"
  | "hot";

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
  yellow: "#ffd60a",
  purple: "#bf5af2",
  mint: "#63e6e2",
  pink: "#ff375f",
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
  {
    id: "usageWarning",
    label: "Usage warning",
    detail: "Near the line, or on pace to run out · ears twitch, ⚠",
    color: COLORS.yellow,
  },
  { id: "refill", label: "Refilled", detail: "Usage window reset · arms up, battery fills", color: COLORS.green },
  { id: "error", label: "Error", detail: "API error · shakes, red “!”", color: COLORS.red },
  { id: "signIn", label: "Sign in", detail: "Signed out · lock", color: COLORS.orange },
  {
    id: "billing",
    label: "Billing",
    detail: "Billing or account on hold · shakes his head, card",
    color: COLORS.pink,
  },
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
  {
    id: "contextFull",
    label: "Context full",
    detail: "A session’s context is full · stuffed, jar spilling over",
    color: COLORS.purple,
  },
  { id: "paste", label: "Paste", detail: "Your reply is on the clipboard · presses ⌘V, copy sign", color: COLORS.mint },
  {
    id: "lowBattery",
    label: "Battery low",
    detail: "StayAwake: battery low · arms droop, LEDs flicker",
    color: COLORS.red,
  },
  {
    id: "hot",
    label: "Too hot",
    detail: "StayAwake: Mac too hot · melting, fans himself, flame",
    color: COLORS.orange,
  },
];

/**
 * `Clawd.stillTime` and `ClawdGlyph.stillTime` for the moods whose own still frame differs from STILL_T
 * (clock.ts), drawn when nothing may move: Refilled with his arms up and the battery full, and so on.
 */
export const STILL_POSE: Partial<Record<MoodId, number>> = {
  refill: 1.7, // arms up, the battery full
  usageWarning: 0.4, // looking over, an ear twitching
  billing: 0.3, // mid-shake, looking right
  paste: 0.35, // the second press
  hot: 0.6, // fanning, arm up
  contextFull: 0.2, // stuffed
  lowBattery: 0.5, // drooping, lit
};
export const STILL_GLYPH: Partial<Record<MoodId, number>> = {
  refill: 1.7, // full
  usageWarning: 0, // the triangle at full brightness
  billing: 0.5, // lit
  contextFull: 0, // the drop at the rim
  paste: 0.5, // both sheets lit
  lowBattery: 0.2, // the last column lit
  hot: 0, // the tall flame
};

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
  let lit = 1; // his LEDs' brightness (Battery low flickers it)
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
    case "refill": {
      // A usage window refilled, 2s a round, in step with the battery glyph: arms up (the stretch's pose),
      // then a quick crouch with the arms down while the battery charges (0.6–1.0s), and a spring back up
      // as it fills. Arms up for most of the round, so it reads as "powered up", never as Done's hop.
      const u = cycle(2.0) * 2.0;
      if (u >= 0.6 && u < 1.0) dy = 0.6;
      else {
        rows[0][0] = "X";
        rows[0][6] = "X";
        rows[2][0] = ".";
        rows[2][6] = ".";
        if (u >= 1.0 && u < 1.35) dy = -Math.sin(((u - 1.0) / 0.35) * Math.PI) * 2.2;
      }
      if (blink) closed = true;
      break;
    }
    case "usageWarning": {
      // Uneasy, not slumped yet (that's Usage limit): eyes on the warning to his right, and his ears
      // twitch, one then the other, 0.3s each in a 1.2s round.
      rows[1] = "XXEXXXE".split("");
      const twitch = Math.floor(t / 0.3) % 4;
      if (twitch === 1) rows[0][1] = ".";
      else if (twitch === 3) rows[0][5] = ".";
      if (blink) closed = true;
      break;
    }
    case "billing": {
      // Shaking his head, "no": the eyes and a small lean go left, right, left (0.2s each), then a still
      // pause, 2s a round. Slower and fewer than Error's shudder.
      const u = cycle(2.0) * 2.0;
      if (u < 0.6) {
        const left = Math.floor(u / 0.2) % 2 === 0;
        rows[1] = (left ? "EXXXEXX" : "XXEXXXE").split("");
        dx = left ? -0.5 : 0.5;
      }
      if (blink) closed = true;
      break;
    }
    case "contextFull":
      // Stuffed: the ears pressed flat and the feet filled in, and a strained breath every second.
      rows = [".......", "XEXXXEX", "XXXXXXX", "XXXXXXX"].map((r) => r.split(""));
      dy = cycle(1.0) < 0.5 ? 0 : -0.5;
      if (blink) closed = true;
      break;
    case "paste": {
      // Pressing ⌘V: both arms come down together twice (0.15s each), then a rest, 1.6s a round.
      const u = cycle(1.6) * 1.6;
      if (u < 0.15 || (u >= 0.3 && u < 0.45)) {
        rows[2][0] = ".";
        rows[2][6] = ".";
        rows[3][0] = "X";
        rows[3][6] = "X";
        dy = 0.5;
      }
      if (blink) closed = true;
      break;
    }
    case "lowBattery": {
      // Running down: the arms hang a row lower, he sags slowly, and twice a round his LEDs flicker dim,
      // like a screen on its last percent.
      rows[2][0] = ".";
      rows[2][6] = ".";
      rows[3][0] = "X";
      rows[3][6] = "X";
      dy = 0.8 + Math.sin((2 * Math.PI * t) / 2.0) * 0.3;
      const u = cycle(2.0) * 2.0;
      if ((u >= 1.2 && u < 1.3) || (u >= 1.4 && u < 1.48)) lit = 0.4;
      if (blink) closed = true;
      break;
    }
    case "hot": {
      // Melting: the feet run into a puddle and he sags a little, fanning himself slowly with one arm
      // (0.45s a flap), with a weary bob on each down-stroke.
      rows[3] = "XXXXXXX".split("");
      const up = step(0.45);
      if (up) {
        rows[0][6] = "X";
        rows[2][6] = ".";
      }
      dy = up ? 0.5 : 0.8;
      if (blink) closed = true;
      break;
    }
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

  const levels = rows.map((row) => row.map((ch) => (ch === "X" ? lit : ch === "E" ? (closed ? 1 : -1) : 0)));
  return { levels, dx, dy, tilt };
}

const grid = (rows: string[], lit: number | ((r: number, c: number) => number) = 1) =>
  rows.map((row, r) => row.split("").map((ch, c) => (ch === "X" ? (typeof lit === "number" ? lit : lit(r, c)) : 0)));

/** A battery lying down (5×3, the nub on the right): `cell(column)` lights its five columns. */
const battery = (cell: (c: number) => number, nub: number) =>
  [0, 1, 2].map((r) => [...[0, 1, 2, 3, 4].map(cell), r === 1 ? nub : 0]);

/** Too hot's flame (5×6): six shapes, each a cell or two from the last, so it licks upward. */
const FLAME = (() => {
  const o = 0.45;
  const m = 0.75;
  const c = 1;
  return [
    // tall
    [
      [0, 0, o, 0, 0],
      [0, o, m, 0, 0],
      [0, o, m, o, 0],
      [o, m, c, m, o],
      [o, m, c, m, o],
      [0, o, c, o, 0],
    ],
    // sways right
    [
      [0, 0, 0, o, 0],
      [0, 0, m, o, 0],
      [0, o, m, o, 0],
      [o, m, c, m, o],
      [o, c, c, m, o],
      [0, o, c, o, 0],
    ],
    // an ember lifts
    [
      [0, 0, 0, o, 0],
      [0, 0, o, 0, 0],
      [0, o, m, o, 0],
      [o, m, c, m, o],
      [o, m, c, c, o],
      [0, o, c, o, 0],
    ],
    // ducks low
    [
      [0, 0, 0, 0, 0],
      [0, 0, o, 0, 0],
      [0, o, m, o, 0],
      [o, m, c, m, o],
      [o, c, c, c, o],
      [0, o, c, o, 0],
    ],
    // sways left
    [
      [0, o, 0, 0, 0],
      [0, o, m, 0, 0],
      [0, o, m, o, 0],
      [o, m, c, m, o],
      [o, m, c, c, o],
      [0, o, c, o, 0],
    ],
    // settles
    [
      [0, 0, o, 0, 0],
      [0, o, o, 0, 0],
      [0, o, m, o, 0],
      [o, m, c, m, o],
      [o, m, c, m, o],
      [0, o, c, o, 0],
    ],
  ];
})();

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
    case "refill": {
      // Full for most of the round; in step with Clawd's crouch it drains and charges again column by
      // column (0.6–0.9s), then flashes, nub and all, as he springs up.
      const u = cycle(2.0) * 2.0;
      const lit = u >= 0.6 && u < 0.9 ? Math.floor((u - 0.6) / 0.06) + 1 : 5;
      const flash = u >= 0.9 && u < 1.2;
      return battery((c) => (c < lit ? (flash ? 1 : 0.9) : 0.18), flash ? 1 : 0.5);
    }
    case "usageWarning": {
      // A warning triangle, its "!" cut out in dark cells like his eyes, pulsing like Asking's "?".
      const p = 0.6 + 0.4 * Math.cos((2 * Math.PI * t) / 1.0);
      return [
        [0, 0, p, 0, 0],
        [0, p, -1, p, 0],
        [0, p, -1, p, 0],
        [p, p, p, p, p],
        [p, p, -1, p, p],
      ];
    }
    case "billing": {
      // A bank card, its magnetic stripe in dark cells; twice a round it flashes dim, declined.
      const u = cycle(2.0) * 2.0;
      const a = (u >= 1.0 && u < 1.12) || (u >= 1.24 && u < 1.36) ? 0.3 : 1;
      return [
        [a, a, a, a, a, a],
        [-1, -1, -1, -1, -1, -1],
        [a, a, a, a, a, a],
        [a, 0.4 * a, 0.4 * a, a, a, a],
      ];
    }
    case "contextFull": {
      // A jar full past its rim: lit walls, dimmer contents domed over the top, and a drop running down
      // its right side (0.16s a row, then two beats without).
      const b = 0.5;
      const rows = [
        [0, 1, 1, 1, 0, 0],
        [1, 1, 1, 1, 1, 0],
        [1, b, b, b, 1, 0],
        [1, b, b, b, 1, 0],
        [1, 1, 1, 1, 1, 0],
      ];
      const drop = Math.floor(t / 0.16) % 5;
      if (drop < 3) rows[drop + 1][5] = 1;
      return rows;
    }
    case "paste": {
      // The copy sign (⧉): the sheet behind dim, the one in front lit, which blinks off between Clawd's
      // two presses, as if pasted.
      const u = cycle(1.6) * 1.6;
      const f = u >= 0.15 && u < 0.3 ? 0.18 : 1;
      const b = 0.45;
      return [
        [b, b, b, 0, 0],
        [b, f, f, f, f],
        [b, f, 0, 0, f],
        [0, f, 0, 0, f],
        [0, f, f, f, f],
      ];
    }
    case "lowBattery": {
      // Refilled's battery, nearly empty: one column left, blinking (lit 0.75s of every second).
      const on = cycle(1.0) < 0.75;
      return battery((c) => (c === 0 ? (on ? 1 : 0.3) : 0.18), 0.5);
    }
    case "hot":
      // The flame: a bright core low in the middle, dimmer edges, a new shape every 0.26s.
      return FLAME[Math.floor(t / 0.26) % FLAME.length];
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
