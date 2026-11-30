import { useRef } from "react";
import noise from "../assets/noise.png";
import { useOnScreen, usePrefersReducedMotion } from "../lib/motion";

/** `?t=<ms>` freezes the hero for screenshots (same parser as HeroStage); the clouds freeze at that moment too. */
function frozenFromUrl(): number | null {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("t");
  return v !== null && v !== "" && !Number.isNaN(+v) ? +v : null;
}

/** The MacBook wallpaper's own colours (see AURORA in MacBook.tsx). */
const CLOUDS = [
  // [rgb, alpha, box classes (centre and size), animation name, seconds]
  // Coral: a wide, low horizon glow, the screen's light rising from behind the laptop's top edge.
  [
    "217 119 87",
    0.32,
    "left-[50%] top-[41%] h-[26rem] w-[70rem] max-sm:top-[46%] max-sm:h-[16rem] max-sm:w-[34rem]",
    "cloud-a",
    34,
  ],
  // Violet and blue: either side of the headline, never behind it.
  [
    "128 72 226",
    0.3,
    "left-[14%] top-[26%] h-[40rem] w-[46rem] max-sm:top-[30%] max-sm:h-[22rem] max-sm:w-[26rem]",
    "cloud-b",
    40,
  ],
  [
    "74 112 255",
    0.3,
    "left-[86%] top-[24%] h-[42rem] w-[48rem] max-sm:top-[28%] max-sm:h-[22rem] max-sm:w-[26rem]",
    "cloud-c",
    27,
  ],
] as const;

/**
 * "The screen lights the room": behind the hero, an overhead light cone falls onto the MacBook and three
 * soft clouds in the wallpaper's colours drift around it. Only `transform` animates, on elements whose
 * radial-gradient is already soft; grain sits over it so the gradients don't band, and everything fades to
 * the page black at the bottom so the next section joins without a seam.
 */
export function HeroBackdrop({ className = "" }: { className?: string }) {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();
  const frozen = useRef(frozenFromUrl()).current;
  const still = reduced || frozen !== null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
    >
      {/* Overhead light: a faint beam from above the headline, widening onto the laptop. */}
      <div
        className="absolute inset-x-0 top-0 h-[75%]"
        style={{
          background:
            "radial-gradient(36% 62% at 50% 0%, rgb(255 255 255 / 0.09), transparent 100%), conic-gradient(from 180deg at 50% -8%, transparent 0deg, transparent 156deg, rgb(255 255 255 / 0.06) 180deg, transparent 204deg, transparent 360deg)",
        }}
      />
      {CLOUDS.map(([rgb, alpha, box, name, secs]) => (
        <div
          key={name}
          className={`absolute ${box} will-change-transform`}
          style={{
            background: `radial-gradient(closest-side, rgb(${rgb} / ${alpha}), rgb(${rgb} / ${alpha * 0.45}) 45%, rgb(${rgb} / 0) 100%)`,
            animation: `${name} ${secs}s ease-in-out infinite alternate`,
            animationDelay: frozen !== null ? `-${frozen}ms` : undefined,
            animationPlayState: still || !onScreen ? "paused" : "running",
            // Centres the box on its left/top; the separate `translate` property composes with the animated transform.
            translate: "-50% -50%",
          }}
        />
      ))}
      {/* Fine grain over the clouds. */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{ backgroundImage: `url(${noise})`, backgroundSize: "128px 128px" }}
      />
      {/* Side vignette, then the fade into the page black. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, #07070a 0%, transparent 12%, transparent 88%, #07070a 100%), linear-gradient(180deg, transparent 55%, #07070a 100%)",
        }}
      />
    </div>
  );
}
