import type { MoodId } from "../../components/led";
import type { Rect } from "./spring";

/**
 * The island's real proportions, in points (Geometry.swift, IslandShape.swift, measured from the app's
 * own captures). Everything inside the island is laid out in these units and scaled as one.
 */
export const PILL = { w: 58, h: 31, top: 8.5 };
/** The island row: the pill's height plus the camera's extra 2.5pt, starting 6.9pt below the screen top. */
export const ROW = { top: 7, h: 33.5 };
/** Half the strip the compact island leaves empty around the camera. */
export const CLEAR = 39.5;
/** Half the clear zone (camera 59 + 2×8); each wing hangs 10pt + 14pt of padding beyond it. */
export const CLEAR_HALF = 37.5;
/** Width of the status text at least: "Compacting" in 11.5pt semibold. */
export const STATUS_MIN = 69.1;

/** The island's font (index.css `--font-system`), for measuring its text. */
const FONT = `-apple-system, "SF Pro Text", system-ui, "Helvetica Neue", sans-serif`;
const widths = new Map<string, number>();
let ctx: CanvasRenderingContext2D | null | undefined;
/** The width of a line of island text in 11.5pt, in points (an estimate where there is no canvas). */
export function textWidth(text: string, weight: 500 | 600) {
  const key = `${weight} ${text}`;
  let w = widths.get(key);
  if (w === undefined) {
    if (ctx === undefined)
      ctx = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
    if (ctx) {
      ctx.font = `${weight} 11.5px ${FONT}`;
      w = ctx.measureText(text).width;
    } else w = text.length * 6.4;
    widths.set(key, w);
  }
  return w;
}
/** The status is as wide as "Compacting" at least, so the island keeps its width; a longer one grows it. */
export const statusWidth = (text: string) => Math.max(STATUS_MIN, textWidth(text, 600));
/** Columns of each mood's LED glyph (2.2pt each): the left wing hugs its width. */
const GLYPH_COLS: Partial<Record<MoodId, number>> = {
  thinking: 5,
  working: 4,
  writing: 4,
  waiting: 1,
  asking: 3,
  planning: 4,
  done: 5,
  limit: 3,
  usageWarning: 5,
  refill: 6,
  error: 1,
  signIn: 3,
  billing: 6,
  agents: 5,
  compacting: 5,
  searching: 5,
  background: 5,
  contextFull: 6,
  paste: 5,
  lowBattery: 6,
  hot: 5,
};
export const glyphWidth = (mood: MoodId) => (GLYPH_COLS[mood] ?? 0) * 2.2;
/** Clawd (7 × 2.3), the glyph and the status, 8pt apart; the Clean pill is Clawd alone. */
export const compactLeftContent = (mood: MoodId, text: string, clean = false) =>
  clean ? 7 * 2.3 : 7 * 2.3 + 8 + glyphWidth(mood) + 8 + statusWidth(text);
/** Left half of a compact island, from the camera's centre. */
export const compactLeft = (mood: MoodId, text: string, clean = false) =>
  CLEAR_HALF + 24 + compactLeftContent(mood, text, clean);

/**
 * While macOS shows a live activity (the mic in a call, a recording) its camera pill grows and draws
 * on top, so the wings move out to stay clear of it (Geometry.swift: `liveClearZone` 149pt = 2 × 74.5,
 * measured with the Teams mic on), and the island's row grows with the pill: 4.5pt up and 2.5pt down
 * (the app's `liveActivityRise` / `liveActivityDrop`).
 */
export const LIVE = {
  /** Half the clear zone while the pill is grown. */
  clearHalf: 74.5,
  /** How far each wing moves out. */
  shift: 74.5 - CLEAR_HALF,
  /** The island's row while the pill is grown (top 8.5 − 4.5, height 31 + 7). */
  row: { top: 4, h: 38 },
  /** The grown pill: 28pt wider on the left, 35pt on the right, from the capture of a real one. */
  pill: { left: 28, right: 35, rise: 4.5, drop: 2.5 },
  /** The sleeping capsule beside a grown pill: half-widths left and right of the camera's centre. */
  idle: { l: PILL.w / 2 + 28 + 8 + 7 * 2 + 12, r: PILL.w / 2 + 35 + 8 + 14 + 12 },
} as const;
/** Where the right wing starts, from the camera's centre. */
export const RIGHT_START = 47.5;
export const IDLE_HALF = 63; // pill + 68pt, so 63 each side of the centre
export const EXPANDED_RADIUS = 20;
export const PERMISSION_H = 267.5;
export const COMPLETION_H = 225.5;
export const QUESTION_H = 189.5;
export const PLAN_H = 290.5;
export const SWITCHER_H = 234.5;
/** The tallest popup: the island's box is this high. */
export const MAX_H = PLAN_H;

/**
 * `clean` is the Clean pill style (Settings › Display › Pill): just Clawd and a bare session count.
 * `detail` makes it an alert (a usage refill, Context full, StayAwake's battery…): `text` is its title, in
 * the mood's colour, and the detail takes the bell's and the count's place. An alert is never Clean.
 */
export type Compact = { mood: MoodId; text: string; bell: number; sessions: number; clean?: boolean; detail?: string };

/** `hidden` is the camera alone, before the island has popped out (launch). */
export type IslandState =
  | { kind: "hidden" }
  /** `awake`: the same capsule with Clawd's Idle mood (awake, glancing around) and no Zs. */
  | { kind: "idle"; awake?: boolean }
  | ({ kind: "compact" } & Compact)
  | { kind: "permission" }
  | { kind: "question" }
  | { kind: "plan" }
  | { kind: "switcher" }
  | { kind: "completion" };

export type Kind = IslandState["kind"];

const CHIP_W = (n: number) => (n === 1 ? 37 : 37.5);
const SESSIONS_W = (n: number) => (n === 1 ? 51 : 57.5);
/** Clean: only the number, in 11.5pt bold. */
const SESSIONS_CLEAN_W = 7;

/** Right half of a compact island: the bell chip and the session count (or an alert's detail), 14pt of padding after them. */
export function compactRight(s: Pick<Compact, "bell" | "sessions" | "clean" | "detail">) {
  if (s.detail !== undefined) return RIGHT_START + textWidth(s.detail, 500) + 14;
  const sessions = s.clean ? SESSIONS_CLEAN_W : SESSIONS_W(s.sessions);
  const parts = [s.bell > 0 ? CHIP_W(s.bell) : 0, s.sessions > 0 ? sessions : 0].filter(Boolean);
  const content = parts.reduce((a, b) => a + b, 0) + (parts.length - 1 > 0 ? 8 : 0);
  return content > 0 ? RIGHT_START + content + 14 : IDLE_HALF;
}

/** The black shape of a state: extents from the camera centre, the top edge, a height and a radius. */
export function shapeOf(s: IslandState, expandedW: number, live = false): Rect {
  const row = live && (s.kind === "idle" || s.kind === "compact") ? LIVE.row : ROW;
  const top = row.top;
  const popup = (h: number): Rect => ({ l: expandedW / 2, r: expandedW / 2, top, h, radius: EXPANDED_RADIUS });
  switch (s.kind) {
    // Entirely behind the camera pill.
    case "hidden":
      return { l: 21, r: 21, top: PILL.top + 4, h: PILL.h - 8, radius: 11 };
    case "idle":
      return live
        ? { l: LIVE.idle.l, r: LIVE.idle.r, top, h: row.h, radius: row.h / 2 }
        : { l: IDLE_HALF, r: IDLE_HALF, top, h: row.h, radius: row.h / 2 };
    case "compact": {
      const out = live ? LIVE.shift : 0;
      const clean = s.clean && s.detail === undefined;
      return {
        l: compactLeft(s.mood, s.text, clean) + out,
        r: compactRight(s) + out,
        top,
        h: row.h,
        radius: row.h / 2,
      };
    }
    case "permission":
      return popup(PERMISSION_H);
    case "question":
      return popup(QUESTION_H);
    case "plan":
      return popup(PLAN_H);
    case "switcher":
      return popup(SWITCHER_H);
    case "completion":
      return popup(COMPLETION_H);
  }
}

export const isPopup = (k: Kind) => k !== "hidden" && k !== "idle" && k !== "compact";

/** The mood light each state casts. */
export type Glow = "none" | "blue" | "coral" | "green" | "gray";
export function glowOf(s: IslandState): Glow {
  switch (s.kind) {
    case "hidden":
      return "none";
    case "idle":
      return "gray";
    case "compact":
      return s.mood === "done"
        ? "green"
        : ["thinking", "writing", "working", "agents", "compacting", "searching", "background"].includes(s.mood)
          ? "blue"
          : "coral";
    case "permission":
    case "question":
    case "plan":
      return "coral";
    case "completion":
      return "green";
    case "switcher":
      return "blue";
  }
}
