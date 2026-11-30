import { useTimeline, type Timeline } from "../../lib/useTimeline";
import { Island } from "../../illustrations/island/Island";
import { Window } from "../../illustrations/desktop/Window";
import { MenuBar, AURORA } from "../../illustrations/MacBook";
import type { IslandState } from "../../illustrations/island/metrics";
import { Segmented, Stage, Tile, fit, useScene } from "./kit";

/** `ptr`: 0 away, 1 over Clean, 2 pressing Clean, 3 over Detailed, 4 pressing Detailed. */
type S = { clean: boolean; ptr: 0 | 1 | 2 | 3 | 4 };
const START: S = { clean: false, ptr: 0 };

/** The pointer picks Clean in Settings, the pill follows; then it picks Detailed again. */
const TIMELINE: Timeline<S> = [
  [0, START],
  [1200, { ptr: 1 }],
  [2100, { ptr: 2, clean: true }],
  [2400, { ptr: 1 }],
  [3600, { ptr: 3 }],
  [4500, { ptr: 4, clean: false }],
  [4800, { ptr: 3 }],
  [5400, { ptr: 0 }],
];

const state = (clean: boolean): IslandState => ({
  kind: "compact",
  mood: "writing",
  text: "Writing",
  bell: 1,
  sessions: 1,
  clean,
});

/** Where the pointer's tip rests inside the switch, as shares of its box. */
const AT = [
  { x: 1.12, y: 1.9, o: 0 },
  { x: 0.76, y: 0.62, o: 1 },
  { x: 0.76, y: 0.62, o: 1 },
  { x: 0.26, y: 0.62, o: 1 },
  { x: 0.26, y: 0.62, o: 1 },
] as const;

function Pointer({ ptr, instant }: { ptr: S["ptr"]; instant: boolean }) {
  const a = AT[ptr];
  const press = ptr === 2 || ptr === 4;
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="20"
      viewBox="0 0 20 24"
      className="pointer-events-none absolute z-10"
      style={{
        left: `${a.x * 100}%`,
        top: `${a.y * 100}%`,
        opacity: a.o,
        transform: `scale(${press ? 0.86 : 1})`,
        transformOrigin: "2px 2px",
        transition: instant
          ? "none"
          : "left 700ms cubic-bezier(0.45,0,0.2,1), top 700ms cubic-bezier(0.45,0,0.2,1), opacity 250ms, transform 120ms",
        filter: "drop-shadow(0 1px 2px rgb(0 0 0 / 0.5))",
      }}
    >
      <path
        d="M2 1.500v17l4.400-4.100 3 6.700 3-1.400-3-6.600h6.100Z"
        fill="#fff"
        stroke="#000"
        strokeWidth="1.300"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Detailed (Clawd, status, bell, sessions) and Clean (Clawd, bell, a bare count), switched in Settings. */
export function PillStyles() {
  const { ref, on, reduced, width } = useScene();
  const s = useTimeline<S>({
    timeline: TIMELINE,
    initial: START,
    loopFrom: 0,
    loopMs: 6800,
    visible: on,
    frozen: reduced ? 3000 : null,
  });
  const S_ = fit(width, 380, 1.45, 0.6);
  const k = fit(width, 400, 1.05, 0.75);
  const E = 648;
  const W = 300;
  return (
    <Tile
      title="Two pill styles"
      text="Detailed shows the status. Clean is just Clawd and a count, for more menu bar room."
      stage={
        <Stage tint="orange" stageRef={ref} style={{ background: AURORA }}>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(90%_80%_at_50%_0%,rgb(217_119_87/0.2),transparent_70%)]"
          />
          <MenuBar w={width} S={S_} titles={false} status={false} />
          <div className="absolute top-0 left-1/2 w-0">
            <Island state={state(s.clean)} scale={S_} expandedW={E} left={-(E * S_) / 2} centred instant={reduced} />
          </div>
          {/* Settings › Display: the switch that has the pill follow. */}
          <div
            className="absolute left-1/2 font-system"
            style={{
              top: 40 * S_ + 14,
              width: W,
              height: 80,
              marginLeft: -W / 2,
              transform: `scale(${k})`,
              transformOrigin: "50% 0",
            }}
          >
            <Window title="Display" left={0} top={0} width={W} height={80} bg="#232326" titleBar="#2c2c30">
              <div className="flex h-[52px] items-center justify-between px-4">
                <span className="text-[12.5px] text-white/85">Pill style</span>
                <div className="relative">
                  <Segmented options={["Detailed", "Clean"]} index={s.clean ? 1 : 0} />
                  <Pointer ptr={s.ptr} instant={reduced} />
                </div>
              </div>
            </Window>
          </div>
        </Stage>
      }
    />
  );
}
