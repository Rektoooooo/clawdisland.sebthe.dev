import { useEffect, useRef, useState } from "react";
import { Play, Volume2 } from "lucide-react";
import { playTune, type TuneName } from "../lib/synth";
import { cx } from "./layout";

const TUNES: { name: TuneName; label: string }[] = [
  { name: "complete", label: "Done" },
  { name: "approval", label: "Needs you" },
  { name: "boot", label: "Startup" },
];

/** Three ▶ buttons that play Clawd's chip-tunes, synthesized in the browser on click. */
export function SoundButtons() {
  const [playing, setPlaying] = useState<TuneName | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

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
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Play Clawd's sounds">
      {TUNES.map((t) => {
        const on = playing === t.name;
        return (
          <button
            key={t.name}
            type="button"
            onClick={() => void play(t.name)}
            aria-label={`Play the ${t.label} sound`}
            className={cx(
              "inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium transition-colors duration-150",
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
