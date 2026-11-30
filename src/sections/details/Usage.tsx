import { useTimeline, type Timeline } from "../../lib/useTimeline";
import { Starburst, T } from "../../illustrations/island/parts";
import { Stage, Tile, useScene } from "./kit";

type S = { five: number; week: number };
/** The bars fill when the tile scrolls into view, then the limits climb through the colour levels. */
const TIMELINE: Timeline<S> = [
  [0, { five: 0, week: 0 }],
  [350, { five: 44, week: 38 }],
  [3300, { five: 76, week: 71 }],
  [6100, { five: 94, week: 90 }],
];

/** Theme.usageColor: green under 70, orange under 90, red above. */
const color = (p: number) => (p < 70 ? T.usageOK : p < 90 ? T.orange : T.usageHigh);

function Bar({ label, pct, reset }: { label: string; pct: number; reset: string }) {
  const c = color(pct);
  return (
    <div>
      <div className="flex items-baseline justify-between font-system-mono text-[13px] font-bold">
        <span style={{ color: T.usageLabel }}>{label}</span>
        <span className="flex items-baseline gap-3">
          <span className="text-[11px] font-medium" style={{ color: T.usageReset }}>
            resets in {reset}
          </span>
          <span
            className="pct inline-block w-[3ch] text-right text-[15px] tabular-nums transition-colors duration-500"
            style={{ color: c, ["--pct" as string]: pct }}
          />
        </span>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/[0.07]">
        <div
          className="h-full rounded-full transition-[width,background-color] duration-[1400ms] ease-out-soft"
          style={{ width: `${pct}%`, background: c, boxShadow: `0 0 14px ${c}66` }}
        />
      </div>
    </div>
  );
}

export function UsageTile() {
  const { ref, on, reduced } = useScene();
  const s = useTimeline<S>({
    timeline: TIMELINE,
    initial: { five: 0, week: 0 },
    loopFrom: 0,
    loopMs: 9400,
    visible: on,
    frozen: reduced ? 3300 : null,
  });
  return (
    <Tile
      title="Usage limits"
      text="Your 5-hour and weekly limits in the island and, if you like, in the menu bar. Coloured by how much is used."
      stage={
        <Stage tint="green" stageRef={ref}>
          <div className="absolute inset-0 flex flex-col justify-center gap-5 px-6 sm:px-9">
            <div className="flex items-center gap-2 text-[11px] font-medium tracking-wide text-white/45 uppercase">
              <Starburst size={13} />
              Claude usage
            </div>
            <Bar label="5h" pct={s.five} reset="1h28m" />
            <Bar label="7d" pct={s.week} reset="2d16h" />
          </div>
        </Stage>
      }
    />
  );
}
