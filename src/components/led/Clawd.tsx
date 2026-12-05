import { LedGrid } from "./LedGrid";
import { useLedTime } from "./clock";
import { MOOD_BY_ID, SLEEP_Z, STILL_GLYPH, STILL_POSE, booting, clawdPose, glyphLevels, type MoodId } from "./mascot";

/**
 * Clawd, animated per mood: a 7×4 LED sprite. `pixel` is the size of one LED in CSS px. Motion is
 * ported in points and scaled with the pixel size (the app draws him at 2.3), so a big Clawd moves
 * in proportion. `t` freezes him at a moment (seconds); otherwise he runs on the shared clock while
 * on screen and stands still for reduced motion.
 */
export function Clawd({
  mood,
  pixel = 2.3,
  color,
  t,
  bootAt,
  className,
}: {
  mood: MoodId;
  pixel?: number;
  color?: string;
  t?: number;
  /** Launch: his LEDs light up one by one from this moment, on the LED clock (seconds). Unset: fully lit. */
  bootAt?: number;
  className?: string;
}) {
  const [ref, now] = useLedTime<HTMLSpanElement>(STILL_POSE[mood]);
  const time = t ?? now;
  const p = clawdPose(mood, time);
  const levels = bootAt === undefined ? p.levels : booting(p.levels, time - bootAt);
  const k = pixel / 2.3;
  return (
    <span
      ref={ref}
      className={`relative block shrink-0 ${className ?? ""}`}
      style={{ width: 7 * pixel, height: 4 * pixel }}
    >
      <span
        className="absolute inset-0"
        style={{
          transform: `translate(${p.dx * k}px, ${p.dy * k}px) rotate(${p.tilt}deg)`,
          transformOrigin: "50% 100%",
        }}
      >
        <LedGrid levels={levels} pixel={pixel} color={color ?? MOOD_BY_ID[mood].color} />
      </span>
    </span>
  );
}

/** The small LED glyph beside Clawd, one per mood (none for sleeping and idle). */
export function Glyph({
  mood,
  pixel = 2.2,
  color,
  t,
  className,
}: {
  mood: MoodId;
  pixel?: number;
  color?: string;
  t?: number;
  className?: string;
}) {
  const [ref, now] = useLedTime<HTMLSpanElement>(STILL_GLYPH[mood]);
  const levels = glyphLevels(mood, t ?? now);
  if (!levels) return null;
  return (
    <span ref={ref} className={`block shrink-0 ${className ?? ""}`}>
      <LedGrid levels={levels} pixel={pixel} color={color ?? MOOD_BY_ID[mood].color} />
    </span>
  );
}

/** Two LED "z"s drifting up and fading, for the sleeping island. */
export function SleepZ({
  color = MOOD_BY_ID.sleeping.color,
  pixel = 1.8,
  t,
  className,
}: {
  color?: string;
  pixel?: number;
  t?: number;
  className?: string;
}) {
  const [ref, now] = useLedTime<HTMLSpanElement>();
  const time = t ?? now;
  const w = pixel * 7;
  const h = pixel * 4 + 8;
  return (
    <span ref={ref} className={`relative block shrink-0 ${className ?? ""}`} style={{ width: w, height: h }}>
      {[0, 1].map((i) => {
        // Each z rises 6pt over 2.4s, fading in then out; the second, smaller one trails by half a
        // cycle and sits up and to the right, like a sleeping "z z".
        const phase = frac(time / 2.4 + i * 0.5);
        const size = i === 0 ? pixel : pixel * 0.7;
        const x = i === 0 ? -pixel * 1.2 : pixel * 2.2;
        const y = 3 - phase * 6 - (i === 0 ? 0 : 2);
        return (
          <span
            key={i}
            className="absolute"
            style={{
              left: w / 2 - 2 * size + x,
              top: h / 2 - 2 * size + y,
              opacity: Math.sin(phase * Math.PI),
            }}
          >
            <LedGrid levels={SLEEP_Z} pixel={size} color={color} />
          </span>
        );
      })}
    </span>
  );
}

const frac = (v: number) => ((v % 1) + 1) % 1;
