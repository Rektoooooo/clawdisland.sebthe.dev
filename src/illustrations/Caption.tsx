import { symbolize } from "../components/typography";
import type { Caption as CaptionState } from "./island/timeline";

/** The mood colours of the caption's dot. */
const DOT = { blue: "#0a84ff", coral: "#d97757", green: "#30d158", gray: "#9a9aa0" } as const;

/**
 * A minimal line under the screen that says what the island is doing and why: small, muted, with a
 * coloured dot. It crossfades (each new line fades in from below), and always keeps its height.
 */
export function Caption({ caption }: { caption: CaptionState | null }) {
  return (
    <p aria-live="off" className="flex h-9 items-center justify-center text-[13px] text-muted-foreground sm:text-sm">
      {caption && (
        <span key={caption.text} className="caption-in inline-flex items-center gap-2.5">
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
      )}
    </p>
  );
}
