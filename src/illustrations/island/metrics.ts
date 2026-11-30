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
  error: 1,
  signIn: 3,
};
export const glyphWidth = (mood: MoodId) => (GLYPH_COLS[mood] ?? 0) * 2.2;
/** Clawd (7 × 2.3), the glyph and the status, 8pt apart. */
export const compactLeftContent = (mood: MoodId) => 7 * 2.3 + 8 + glyphWidth(mood) + 8 + STATUS_MIN;
/** Left half of a compact island, from the camera's centre. */
export const compactLeft = (mood: MoodId) => CLEAR_HALF + 24 + compactLeftContent(mood);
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

export type Compact = { mood: MoodId; text: string; bell: number; sessions: number };

/** `hidden` is the camera alone, before the island has popped out (launch). */
export type IslandState =
  | { kind: "hidden" }
  | { kind: "idle" }
  | ({ kind: "compact" } & Compact)
  | { kind: "permission" }
  | { kind: "question" }
  | { kind: "plan" }
  | { kind: "switcher" }
  | { kind: "completion" };

export type Kind = IslandState["kind"];

const CHIP_W = (n: number) => (n === 1 ? 37 : 37.5);
const SESSIONS_W = (n: number) => (n === 1 ? 51 : 57.5);

/** Right half of a compact island: the bell chip and the session count, 14pt of padding after them. */
export function compactRight(s: Pick<Compact, "bell" | "sessions">) {
  const parts = [s.bell > 0 ? CHIP_W(s.bell) : 0, s.sessions > 0 ? SESSIONS_W(s.sessions) : 0].filter(Boolean);
  const content = parts.reduce((a, b) => a + b, 0) + (parts.length - 1 > 0 ? 8 : 0);
  return content > 0 ? RIGHT_START + content + 14 : IDLE_HALF;
}

/** The black shape of a state: extents from the camera centre, the top edge, a height and a radius. */
export function shapeOf(s: IslandState, expandedW: number): Rect {
  const top = ROW.top;
  const popup = (h: number): Rect => ({ l: expandedW / 2, r: expandedW / 2, top, h, radius: EXPANDED_RADIUS });
  switch (s.kind) {
    // Entirely behind the camera pill.
    case "hidden":
      return { l: 21, r: 21, top: PILL.top + 4, h: PILL.h - 8, radius: 11 };
    case "idle":
      return { l: IDLE_HALF, r: IDLE_HALF, top, h: ROW.h, radius: ROW.h / 2 };
    case "compact":
      return { l: compactLeft(s.mood), r: compactRight(s), top, h: ROW.h, radius: ROW.h / 2 };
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
        : s.mood === "thinking" || s.mood === "writing" || s.mood === "working"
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
