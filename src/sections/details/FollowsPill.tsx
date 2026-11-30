import { useTimeline, type Timeline } from "../../lib/useTimeline";
import { Island } from "../../illustrations/island/Island";
import { Window } from "../../illustrations/desktop/Window";
import { MenuBar, AURORA } from "../../illustrations/MacBook";
import type { IslandState } from "../../illustrations/island/metrics";
import { Stage, Tile, fit, useScene } from "./kit";

/** 0 ready to start, 1 connecting, 2 in the call, 3 ended. */
type S = { phase: 0 | 1 | 2 | 3; live: boolean; sec: number };
const START: S = { phase: 0, live: false, sec: 0 };
const WRITING: IslandState = { kind: "compact", mood: "writing", text: "Writing", bell: 0, sessions: 1 };

/**
 * The call window never leaves: Start call, connecting, in a call (macOS grows its pill, the wings move
 * out), call ended (the pill shrinks), and back. The island never moves without a visible cause.
 */
const TIMELINE: Timeline<S> = [
  [0, START],
  [1500, { phase: 1 }],
  [2700, { phase: 2, live: true, sec: 0 }],
  ...Array.from({ length: 4 }, (_, i): [number, Partial<S>] => [3700 + i * 1000, { sec: i + 1 }]),
  [7600, { phase: 3, live: false }],
  [9200, START],
];

/** Twice the island's left half beside a grown pill, in points (the island is centred in the stage). */
const DESIGN = 440;

const TILE = [
  ["#5b6cff", "#9a5bff"],
  ["#ff8a5b", "#d9507a"],
] as const;

const round = "flex size-[22px] items-center justify-center rounded-full bg-white/12";

/** A generic video call: title bar, two video tiles and a bottom row that follows the call's phase. */
function Call({ phase, sec }: { phase: S["phase"]; sec: number }) {
  const inCall = phase === 2;
  return (
    <Window title="Video call" left={0} top={0} width={300} height={132} bg="#1c1c1f" titleBar="#2a2a2e">
      <div className="relative px-2.5 pt-2.5">
        <span className="absolute top-[-21px] right-3 font-system-mono text-[11px] text-white/55 tabular-nums">
          {phase >= 2 ? `00:0${sec}` : ""}
        </span>
        <div className="grid grid-cols-2 gap-2">
          {TILE.map(([a, b], i) => (
            <div
              key={i}
              className="relative flex h-[58px] items-center justify-center overflow-hidden rounded-[7px] transition-[opacity,filter] duration-500"
              style={{
                background: `linear-gradient(145deg, ${a}, ${b})`,
                opacity: inCall ? 1 : 0.22,
                filter: inCall ? "none" : "saturate(0.3)",
              }}
            >
              <span className="size-[22px] rounded-full bg-white/30" />
              <span className="absolute bottom-0 left-0 h-6 w-full bg-gradient-to-t from-black/35 to-transparent" />
            </div>
          ))}
        </div>
        <div className="mt-2 flex h-[22px] items-center justify-center gap-2 text-[11.5px] font-medium">
          {phase === 0 && (
            <span className="flex h-[22px] items-center rounded-full bg-[#30d158] px-3.5 text-black">Start call</span>
          )}
          {phase === 1 && (
            <span className="flex items-center gap-1.5 text-white/65">
              <span className="size-3 animate-spin rounded-full border-[1.5px] border-white/25 border-t-white/80" />
              Connecting…
            </span>
          )}
          {inCall && (
            <>
              <span className={round}>
                <svg width="10" height="12" viewBox="0 0 10 12" fill="white" fillOpacity="0.85" aria-hidden="true">
                  <rect x="3" y="0" width="4" height="8" rx="2" />
                  <path d="M1 6a4 4 0 0 0 8 0" stroke="white" strokeOpacity="0.85" strokeWidth="1" fill="none" />
                </svg>
              </span>
              <span className={round}>
                <svg width="12" height="9" viewBox="0 0 12 9" fill="white" fillOpacity="0.85" aria-hidden="true">
                  <rect x="0" y="1" width="8" height="7" rx="1.5" />
                  <path d="M9 3.500 12 2v5L9 5.500Z" />
                </svg>
              </span>
              <span className="flex h-[22px] w-9 items-center justify-center rounded-full bg-[#ff453a]">
                <svg width="12" height="5" viewBox="0 0 12 5" fill="white" aria-hidden="true">
                  <path d="M1 3.800C3 1.200 9 1.200 11 3.800L9.800 4.800 8 3.800V2.500a5 5 0 0 0-4 0v1.300L2.200 4.800Z" />
                </svg>
              </span>
            </>
          )}
          {phase === 3 && <span className="text-[#ff6b61]">Call ended</span>}
        </div>
      </div>
    </Window>
  );
}

export function FollowsPill() {
  const { ref, on, reduced, width } = useScene();
  const s = useTimeline<S>({
    timeline: TIMELINE,
    initial: START,
    loopFrom: 0,
    loopMs: 10000,
    visible: on,
    // Reduced motion: in the call, the pill grown.
    frozen: reduced ? 4200 : null,
  });
  const S_ = fit(width, DESIGN, 1.5, 0.55);
  const k = fit(width, 360, 0.95, 0.7);
  const E = 648;
  return (
    <Tile
      title="Follows the camera pill"
      text="As slim as your Mac's camera pill. When macOS grows it for a call or a recording, the wings make room."
      stage={
        <Stage tint="blue" stageRef={ref} style={{ background: AURORA }}>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(90%_80%_at_50%_0%,rgb(10_132_255/0.14),transparent_70%)]"
          />
          <MenuBar w={width} S={S_} titles={false} status={false} />
          <div
            className="absolute left-1/2 font-system"
            style={{
              top: 40 * S_ + 12,
              width: 300,
              height: 132,
              marginLeft: -150,
              transform: `scale(${k})`,
              transformOrigin: "50% 0",
            }}
          >
            <Call phase={s.phase} sec={s.sec} />
          </div>
          <div className="absolute top-0 left-1/2 w-0">
            <Island
              state={WRITING}
              scale={S_}
              expandedW={E}
              left={-(E * S_) / 2}
              live={s.live}
              centred
              instant={reduced}
            />
          </div>
        </Stage>
      }
    />
  );
}
