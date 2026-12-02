import { useState } from "react";
import { COLORS, Clawd, ledNow } from "./led";
import { usePrefersReducedMotion } from "../lib/motion";

/**
 * The app icon, alive: its dark rounded square with the real LED Clawd on it, in proportion to
 * icon.png (body 80% of the canvas, one LED a sixteenth of it). He lights up once when the page
 * loads, then idles as in the app: breathes, blinks, glances left and right, stretches. `waving`
 * (the logo is hovered or focused) makes him hop and wave hello. Reduced motion: a still Clawd.
 */
export function LiveIcon({ size = 28, waving = false }: { size?: number; waving?: boolean }) {
  const reduced = usePrefersReducedMotion();
  // Booting needs a moving clock; for reduced motion he is simply lit.
  const [bootAt] = useState(() => (reduced ? undefined : ledNow() + 0.25));
  const inset = size * 0.098;
  return (
    <span aria-hidden="true" className="relative block shrink-0" style={{ width: size, height: size }}>
      <span
        className="absolute flex items-center justify-center overflow-hidden"
        style={{
          inset,
          borderRadius: (size - 2 * inset) * 0.23,
          background: "linear-gradient(180deg, #262322 0%, #1b1918 100%)",
          boxShadow: "inset 0 0 0 0.5px rgb(255 255 255 / 0.09), 0 1px 2px rgb(0 0 0 / 0.5)",
        }}
      >
        {/* Reduced motion (even if turned on later): lit, still, and no wave. */}
        <Clawd
          mood={waving && !reduced ? "waiting" : "idle"}
          pixel={size / 16}
          color={COLORS.coral}
          bootAt={reduced ? undefined : bootAt}
        />
      </span>
    </span>
  );
}
