import type { MoodId } from "../../components/led";

/**
 * The island's real proportions, in points (Geometry.swift, IslandShape.swift, measured from the app's
 * own captures). Everything inside the island is laid out in these units and scaled as one.
 */
export const PILL = { w: 58, h: 31, top: 8.5 };
/** The island row: the pill's height plus the camera's extra 2.5pt, starting 6.9pt below the screen top. */
export const ROW = { top: 6.9, h: 33.5 };
/** Half the strip the compact island leaves empty around the camera. */
export const CLEAR = 39.5;
/** Left half of the compact island (from the camera's centre): Clawd, glyph and a status as wide as "Compacting". */
export const COMPACT_LEFT = 171.5;
/** Where the right wing starts, from the camera's centre. */
export const RIGHT_START = 47.5;
export const IDLE_HALF = 63; // pill + 68pt, so 63 each side of the centre
export const EXPANDED_RADIUS = 20;
export const PERMISSION_H = 267;
export const COMPLETION_H = 226;

export type Compact = { mood: MoodId; text: string; bell: number; sessions: number };

export type IslandState =
  { kind: "idle" } | ({ kind: "compact" } & Compact) | { kind: "permission" } | { kind: "completion" };

const CHIP_W = 37.5;
const SESSIONS_W = (n: number) => (n === 1 ? 51 : 57.5);

/** Right half of a compact island: the bell chip and the session count, 14pt of padding after them. */
export function compactRight(s: Pick<Compact, "bell" | "sessions">) {
  const parts = [s.bell > 0 ? CHIP_W : 0, s.sessions > 0 ? SESSIONS_W(s.sessions) : 0].filter(Boolean);
  const content = parts.reduce((a, b) => a + b, 0) + (parts.length - 1 > 0 ? 8 : 0);
  return content > 0 ? RIGHT_START + content + 14 : IDLE_HALF;
}

/** The black shape of a state, as extents from the camera centre and a height. */
export function shapeOf(s: IslandState, expandedW: number) {
  switch (s.kind) {
    case "idle":
      return { l: IDLE_HALF, r: IDLE_HALF, h: ROW.h, radius: ROW.h / 2 };
    case "compact":
      return { l: COMPACT_LEFT, r: compactRight(s), h: ROW.h, radius: ROW.h / 2 };
    case "permission":
      return { l: expandedW / 2, r: expandedW / 2, h: PERMISSION_H, radius: EXPANDED_RADIUS };
    case "completion":
      return { l: expandedW / 2, r: expandedW / 2, h: COMPLETION_H, radius: EXPANDED_RADIUS };
  }
}
