import { useTimeline, type Timeline } from "../../lib/useTimeline";
import { Window } from "../../illustrations/desktop/Window";
import { MenuBar, AURORA } from "../../illustrations/MacBook";
import { CameraPill } from "../../illustrations/island/parts";
import { Stage, Tile, fit, useScene } from "./kit";

type S = { step: 0 | 1 | 2 };
/** The island isn't running: Claude Code asks in the terminal, and the answer goes in there too. */
const TIMELINE: Timeline<S> = [
  [0, { step: 0 }],
  [800, { step: 1 }],
  [3600, { step: 2 }],
];

const CORAL = "#d97757";
const DIM = "rgb(255 255 255 / 0.5)";

export function NeverInWay() {
  const { ref, on, reduced, width } = useScene();
  const s = useTimeline<S>({
    timeline: TIMELINE,
    initial: { step: 0 },
    loopFrom: 0,
    loopMs: 7600,
    visible: on,
    frozen: reduced ? 2000 : null,
  });
  const k = fit(width, 560, 1.15, 0.62);
  const W = 520;
  return (
    <Tile
      title="Never in the way"
      text="If the island isn't running, Claude Code just asks in the terminal as usual."
      stage={
        <Stage tint="coral" stageRef={ref} style={{ background: AURORA }}>
          <div aria-hidden="true" className="absolute inset-0 bg-black/30" />
          <MenuBar w={width} S={k * 0.9} titles={false} status={false} />
          {/* Just the camera: no island. */}
          <div
            className="absolute top-0 left-1/2 w-0"
            style={{ transform: `scale(${k * 0.9})`, transformOrigin: "0 0" }}
          >
            <CameraPill cx={0} />
          </div>
          <div
            className="absolute left-1/2 font-system"
            style={{
              top: 46 * k,
              width: W,
              marginLeft: -W / 2,
              transform: `scale(${k})`,
              transformOrigin: "50% 0",
              height: 230,
            }}
          >
            <Window
              title="claude — api — 120×36"
              left={0}
              top={0}
              width={W}
              height={230}
              bg="#1d1d20"
              titleBar="#2a2a2e"
            >
              <div className="flex flex-col gap-[5px] px-3.5 pt-2.5 font-system-mono text-[11.5px] leading-[16px] text-white/90">
                <div className="flex gap-2">
                  <span style={{ color: DIM }}>{">"}</span>
                  <span>fix the auth bug in middleware</span>
                </div>
                <div>
                  ⏺ <b className="font-semibold">Update</b>(src/auth/middleware.ts)
                </div>
                {s.step === 1 && (
                  <div
                    key="q"
                    className="caption-in mt-1 rounded-[6px] px-3 py-1.5"
                    style={{ boxShadow: `inset 0 0 0 1px ${CORAL}` }}
                  >
                    <div>Do you want to make this edit to middleware.ts?</div>
                    <div style={{ color: "#8ab4ff" }}>❯ 1. Yes</div>
                    <div style={{ color: DIM }}>{"  "}2. Yes, allow all edits during this session</div>
                    <div style={{ color: DIM }}>{"  "}3. No</div>
                  </div>
                )}
                {s.step === 2 && (
                  <div key="r" className="caption-in" style={{ color: DIM }}>
                    {"  ⎿  Updated src/auth/middleware.ts with "}
                    <span style={{ color: "#8ee89f" }}>3 additions</span>
                    {" and "}
                    <span style={{ color: "#ff9d96" }}>1 removal</span>
                  </div>
                )}
                {s.step === 0 && <span className="caret inline-block h-[14px] w-[7px] bg-white/75" />}
              </div>
            </Window>
          </div>
        </Stage>
      }
    />
  );
}
