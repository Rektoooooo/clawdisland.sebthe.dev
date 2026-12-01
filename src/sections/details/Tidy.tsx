import { ChevronDown, History } from "lucide-react";
import type { MoodId } from "../../components/led";
import { useTimeline, type Timeline } from "../../lib/useTimeline";
import { SwitcherRow, T } from "../../illustrations/island/parts";
import { Panel } from "./Panel";
import { Stage, Tile, fit, useScene } from "./kit";

const SESSIONS = [
  { id: "a", title: "shop · add dark mode", time: "27m" },
  { id: "b", title: "blog · rss feed", time: "1h" },
  { id: "c", title: "ios · release notes", time: "5h" },
  { id: "d", title: "docs · update readme", time: "6h" },
];
type Row = { slot: number; mood: MoodId };
/** `slot` is the row's place in the list; -1 = tucked into "earlier sessions". */
type S = { rows: Row[] };

const rows = (...r: [number, MoodId][]): S => ({ rows: r.map(([slot, mood]) => ({ slot, mood })) });
const START = rows([0, "writing"], [1, "working"], [2, "done"], [3, "done"]);

/**
 * The list tidies itself: finished sessions step aside into one "earlier sessions" row, one comes
 * back to the top when it starts Thinking again, and the list rewinds for the next round.
 */
const TIMELINE: Timeline<S> = [
  [0, START],
  [2400, rows([0, "writing"], [1, "working"], [-1, "done"], [-1, "done"])],
  [5000, rows([1, "writing"], [2, "working"], [0, "thinking"], [-1, "done"])],
  [8200, START],
];

const ROW_H = 38;
const EARLIER_H = 32;

/** Mirrors the app's EarlierSessionsRow (12pt, a clock, a chevron, 30pt tall). */
function Earlier({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-[7px] px-2.5" style={{ height: 30, color: T.textSecondary, fontSize: 12 }}>
      <History size={12} strokeWidth={1.8} />
      <span key={count} className="island-push">
        {count} earlier session{count === 1 ? "" : "s"}
      </span>
      <ChevronDown size={10} strokeWidth={2.2} className="ml-auto" />
    </div>
  );
}

export function Tidy() {
  const { ref, on, reduced, width } = useScene();
  const s = useTimeline<S>({
    timeline: TIMELINE,
    initial: START,
    loopFrom: 0,
    loopMs: 10200,
    visible: on,
    frozen: reduced ? 3400 : null,
  });
  const scale = fit(width, 270, 1, 0.8);
  const shown = s.rows.filter((r) => r.slot >= 0).length;
  const earlier = s.rows.length - shown;
  const height = 8 + shown * ROW_H + (earlier ? EARLIER_H : 0) + 8;
  return (
    <Tile
      title="Tidy by itself"
      text="Finished sessions step aside after a while and come back the moment they do something."
      stage={
        <Stage tint="gray" stageRef={ref}>
          <Panel scale={scale} width={262} top={34}>
            <div className="relative px-3 transition-[height] duration-[640ms] ease-out-soft" style={{ height }}>
              {SESSIONS.map((x, i) => {
                const r = s.rows[i];
                const gone = r.slot < 0;
                const y = 8 + (gone ? shown * ROW_H : r.slot * ROW_H);
                return (
                  <div
                    key={x.id}
                    className="details-row absolute inset-x-3"
                    style={{
                      transform: `translateY(${y}px) scale(${gone ? 0.96 : 1})`,
                      opacity: gone ? 0 : 1,
                      transitionDuration: gone ? "640ms, 240ms" : undefined,
                    }}
                  >
                    <SwitcherRow mood={r.mood} title={x.title} time={x.time} />
                  </div>
                );
              })}
              <div
                className="details-row absolute inset-x-3"
                style={{ transform: `translateY(${8 + shown * ROW_H + 2}px)`, opacity: earlier ? 1 : 0 }}
              >
                <Earlier count={Math.max(earlier, 1)} />
              </div>
            </div>
          </Panel>
        </Stage>
      }
    />
  );
}
