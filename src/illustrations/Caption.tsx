import { useEffect, useState } from "react";
import { symbolize } from "../components/typography";
import type { Caption as CaptionState } from "./island/timeline";

/** The mood colours of the caption's dot. */
const DOT = { blue: "#0a84ff", coral: "#d97757", green: "#30d158", gray: "#9a9aa0" } as const;

/** How long the outgoing line takes to leave (matches `.caption-out`). */
const OUT_MS = 160;
/** A line that replaces another starts rising a moment later, so the two barely overlap. */
const IN_DELAY_MS = 90;

function Line({ caption, out, late = false }: { caption: CaptionState; out: boolean; late?: boolean }) {
  // Fixed at mount: the delay belongs to this line's entrance only.
  const [delay] = useState(late ? `${IN_DELAY_MS}ms` : undefined);
  return (
    <span
      aria-hidden={out || undefined}
      className={`${out ? "caption-out" : "caption-in"} inline-flex items-center gap-2.5 justify-self-center [grid-area:1/1]`}
      style={out ? undefined : { animationDelay: delay }}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full"
        style={{ background: DOT[caption.tone], boxShadow: `0 0 10px ${DOT[caption.tone]}` }}
      />
      <span>
        {caption.text.split(/(⌃\w)/).map((t, i) =>
          i % 2 ? (
            <span key={i} className="font-system">
              {t}
            </span>
          ) : (
            symbolize(t)
          ),
        )}
      </span>
    </span>
  );
}

/**
 * A minimal line under the screen that says what the island is doing and why: small, muted, with a
 * coloured dot. A new line takes over from the old one in the same spot: the old drifts up and out
 * while the new rises in just behind it, never a blank moment and barely an overlap. It always keeps
 * its height.
 */
export function Caption({ caption }: { caption: CaptionState | null }) {
  // React's "previous value" pattern: adjusting state during render, so the outgoing line is in the
  // same paint as the incoming one.
  const [shown, setShown] = useState(caption);
  const [leaving, setLeaving] = useState<{ caption: CaptionState; id: number } | null>(null);
  if (caption?.text !== shown?.text) {
    setShown(caption);
    if (shown) setLeaving({ caption: shown, id: (leaving?.id ?? 0) + 1 });
  }

  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => setLeaving(null), OUT_MS);
    return () => window.clearTimeout(t);
  }, [leaving]);

  return (
    <p aria-live="off" className="grid h-9 items-center text-[13px] text-muted-foreground sm:text-sm">
      {leaving && leaving.caption.text !== caption?.text && (
        <Line key={`out-${leaving.id}`} caption={leaving.caption} out />
      )}
      {caption && <Line key={caption.text} caption={caption} out={false} late={leaving !== null} />}
    </p>
  );
}
