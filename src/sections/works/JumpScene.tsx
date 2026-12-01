import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTimeline, type Timeline } from "../../lib/useTimeline";
import { Island } from "../../illustrations/island/Island";
import type { IslandState } from "../../illustrations/island/metrics";
import { Arrow, offsetIn } from "../../illustrations/Cursor";
import { LedClock } from "../../components/led";
import { Destination, Elsewhere } from "./Destinations";
import type { AppId } from "./apps";

/** The scene, in points; the caller scales it to fit. */
export const SCENE_W = 480;
export const SCENE_H = 316;

/** The island as the app draws it (Island.tsx): its expanded width in points, and its scale here. */
const E = 520;
const ISLAND_S = 0.68;
const ISLAND_LEFT = SCENE_W / 2 - (E * ISLAND_S) / 2;

/** One jump, start to rest; then the next app (or this one again). */
export const JUMP_MS = 6000;
/** A moment after landing: what reduced motion and screenshots show. */
export const LANDED_MS = 3600;

const WORKING: IslandState = { kind: "compact", mood: "writing", text: "Writing", bell: 0, sessions: 3 };

type S = {
  island: IslandState;
  highlight: 0 | 1;
  cursor: "rest" | "card" | "gone";
  down: boolean;
  presses: number;
  front: boolean;
  tab: boolean;
  lit: boolean;
  done: boolean;
};
const INITIAL: S = {
  island: WORKING,
  highlight: 1,
  cursor: "rest",
  down: false,
  presses: 0,
  front: false,
  tab: false,
  lit: false,
  done: false,
};
// Clawd at work in the island; ⌃G opens the session list; the pointer picks "shop · add dark mode"; the
// island folds back to Clawd as that session's window comes forward, its tab is chosen, then the split,
// pane or chat is lit.
const TIMELINE: Timeline<S> = [
  [350, { island: { kind: "switcher" } }],
  [700, { cursor: "card" }],
  [1400, { highlight: 0 }],
  [1650, { down: true }],
  [1800, (_e, s) => ({ down: false, presses: s.presses + 1 })],
  [2000, { island: WORKING, cursor: "gone", front: true }],
  [2350, { tab: true }],
  [2700, { lit: true }],
  [JUMP_MS, { done: true }],
];

/**
 * A jump from the island into one app: the real island (Clawd at work, then its ⌃G session list), a
 * click on "shop · add dark mode", and the window it lives in coming forward over the browser, with only
 * what that app lets a jump pick lit. It plays once while `on` and calls `onDone` at the end; `frozen`
 * (ms) shows one still moment.
 */
export function JumpScene({
  app,
  scale,
  shift = 0,
  on,
  frozen,
  onDone,
}: {
  app: AppId;
  scale: number;
  /** Moves the scene sideways (px), when it's wider than its stage. */
  shift?: number;
  on: boolean;
  frozen: number | null;
  onDone: () => void;
}) {
  const s = useTimeline<S>({
    timeline: TIMELINE,
    initial: INITIAL,
    loopFrom: 0,
    // Never reached: the scene is remounted for every jump.
    loopMs: JUMP_MS * 10,
    visible: on,
    frozen,
  });
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (s.done) done.current();
  }, [s.done]);

  // Where the session card is, once the list is open: measured from the island's own layout.
  const root = useRef<HTMLDivElement>(null);
  const [target, setTarget] = useState({ x: SCENE_W / 2 + 40, y: 80 });
  const open = s.island.kind === "switcher";
  useLayoutEffect(() => {
    const island = root.current?.querySelector<HTMLElement>("[data-island]");
    const card = island?.querySelector<HTMLElement>('[data-cursor="session"]');
    if (!open || !island || !card) return;
    const o = offsetIn(island, card);
    setTarget({
      x: ISLAND_LEFT + (o.x + card.offsetWidth * 0.42) * ISLAND_S - 2,
      y: (o.y + card.offsetHeight * 0.5) * ISLAND_S - 2,
    });
  }, [open]);
  const at = s.cursor === "rest" ? { x: SCENE_W * 0.84, y: SCENE_H * 0.86 } : target;
  const instant = frozen !== null;

  return (
    <div
      ref={root}
      className="absolute top-0 left-1/2"
      style={{
        width: SCENE_W,
        height: SCENE_H,
        marginLeft: -SCENE_W / 2,
        transform: `translateX(${shift}px) scale(${scale})`,
        transformOrigin: "50% 0",
      }}
    >
      {/* A new jump fades its windows in rather than swapping the last app's out in one frame. */}
      <div className="works-enter absolute inset-0">
        <Elsewhere front={s.front} left={16} top={66} width={282} height={196} />
        <Destination app={app} front={s.front} tab={s.tab} lit={s.lit} left={164} top={84} width={300} height={214} />
      </div>

      <div className="absolute inset-0 z-30">
        <LedClock.Provider value={{ frozenAt: instant ? 0.7 : undefined, paused: !on }}>
          <Island
            state={s.island}
            scale={ISLAND_S}
            expandedW={E}
            left={ISLAND_LEFT}
            highlight={s.highlight}
            instant={instant}
          />
        </LedClock.Provider>
      </div>

      {/* The pointer: glides to the session, presses, and fades once the jump starts. */}
      <div
        className="pointer-events-none absolute top-0 left-0 z-40"
        style={{
          transform: `translate(${at.x}px, ${at.y}px)`,
          opacity: s.cursor === "gone" ? 0 : 1,
          transition: instant ? "none" : "transform 760ms cubic-bezier(0.45, 0, 0.2, 1), opacity 300ms ease-out 120ms",
        }}
      >
        {s.presses > 0 && (
          <span
            key={s.presses}
            className="press-ring absolute size-9 rounded-full border-2 border-white/70 bg-white/10"
            style={{ left: 2 - 18, top: 2 - 18 }}
          />
        )}
        <Arrow down={s.down} />
      </div>
    </div>
  );
}
