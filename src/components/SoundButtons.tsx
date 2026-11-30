import { useEffect, useRef, useState } from "react";
import { Play, Volume2 } from "lucide-react";
import { playTune, type TuneName } from "../lib/synth";
import { cx } from "./layout";

const TUNES: { name: TuneName; label: string }[] = [
  { name: "complete", label: "Done" },
  { name: "approval", label: "Needs you" },
  { name: "boot", label: "Startup" },
];

/** Three ▶ buttons that play Clawd's chip-tunes, synthesized in the browser on click (`onPlaying` follows the tune). */
export function SoundButtons({
  onPlaying,
  compact = false,
}: {
  onPlaying?: (name: TuneName | null) => void;
  /** Tighter buttons, for a narrow tile. */
  compact?: boolean;
}) {
  const [playing, setPlayingState] = useState<TuneName | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  /** `onPlaying` hears when a tune starts and when it ends, so something beside the buttons can react. */
  const setPlaying = (name: TuneName | null) => {
    setPlayingState(name);
    onPlaying?.(name);
  };

  const play = async (name: TuneName) => {
    setPlaying(name);
    try {
      const ms = await playTune(name);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setPlaying(null), ms);
    } catch {
      setPlaying(null);
    }
  };

  return (
    <div className={cx("flex flex-wrap", compact ? "gap-1" : "gap-1.5")} role="group" aria-label="Play Clawd's sounds">
      {TUNES.map((t) => {
        const on = playing === t.name;
        return (
          <button
            key={t.name}
            type="button"
            onClick={() => void play(t.name)}
            aria-label={`Play the ${t.label} sound`}
            className={cx(
              "inline-flex h-7 items-center rounded-full border font-medium transition-colors duration-150",
              compact ? "gap-1 px-2 text-[11.5px]" : "gap-1.5 px-2.5 text-[12px]",
              on
                ? "border-brand/40 bg-brand/15 text-brand-content"
                : "border-white/10 bg-white/[0.04] text-ink/85 hover:bg-white/[0.09]",
            )}
          >
            {on ? (
              <Volume2 className="size-2.5" strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Play className="size-2.5 fill-current" strokeWidth={0} aria-hidden="true" />
            )}
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
