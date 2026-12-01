import { useRef, useState } from "react";
import { COLORS, LedGrid } from "../../components/led";
import { useLedTime } from "../../components/led/clock";
import { SoundButtons } from "../../components/SoundButtons";
import type { TuneName } from "../../lib/synth";
import { Stage, Tile, useScene } from "./kit";

const COLS = 22;
const ROWS = 8;
const CORAL = "#d97757";
/** How fast each tune's bars jump (rad/s). */
const SPEED: Record<TuneName, number> = { complete: 7.5, approval: 10, error: 6 };
/** While a tune plays the bars take the colour of Clawd's mood for that moment: Done, Needs you, Error. */
const COLOR: Record<TuneName, string> = { complete: COLORS.green, approval: COLORS.orange, error: COLORS.red };

/** An LED equalizer: bars bounce while a tune plays and breathe gently otherwise. */
function Equalizer({ playing, pixel }: { playing: TuneName | null; pixel: number }) {
  const [ref, t] = useLedTime<HTMLDivElement>();
  const cur = useRef<number[]>(Array(COLS).fill(0.15));
  const levels = Array.from({ length: ROWS }, () => Array<number>(COLS).fill(0.09));
  for (let c = 0; c < COLS; c++) {
    const x = c / (COLS - 1);
    const w = playing ? SPEED[playing] : 1.3;
    const bounce = Math.abs(Math.sin(t * w + c * 1.37) * Math.cos(t * w * 0.53 + c * 0.71));
    // A gentle arch of loudness across the spectrum.
    const arch = 0.55 + 0.45 * Math.sin(Math.PI * (0.1 + 0.8 * x));
    const target = playing ? 0.18 + 0.82 * bounce * arch : 0.3 + 0.2 * Math.sin(t * 1.1 + c * 0.5) * arch;
    cur.current[c] += (target - cur.current[c]) * (playing ? 0.5 : 0.18);
    const h = Math.max(1, Math.round(cur.current[c] * ROWS));
    for (let k = 0; k < h; k++) levels[ROWS - 1 - k][c] = 0.5 + 0.5 * (k / (ROWS - 1));
  }
  return (
    <div ref={ref}>
      <LedGrid levels={levels} pixel={pixel} color={playing ? COLOR[playing] : CORAL} />
    </div>
  );
}

export function Sounds() {
  const { ref, width } = useScene();
  const [playing, setPlaying] = useState<TuneName | null>(null);
  const pixel = Math.max(7, Math.min(12, (width - 44) / COLS));
  return (
    <Tile
      title="8-bit sounds"
      text="Clawd's own chip-tunes, synthesized in code, one per event. Or Claude's own, or any macOS sound."
      stage={
        <Stage tint="coral" stageRef={ref} decorative={false}>
          <div className="absolute inset-x-0 top-6 flex justify-center">
            <Equalizer playing={playing} pixel={pixel} />
          </div>
          <div className="absolute inset-x-0 bottom-4 flex justify-center">
            <SoundButtons onPlaying={setPlaying} compact />
          </div>
        </Stage>
      }
    />
  );
}
