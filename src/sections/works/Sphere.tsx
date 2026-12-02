import { useEffect, useLayoutEffect, useRef } from "react";
import type { App } from "./apps";

type P = { x: number; y: number; z: number };

/** Radians a second while nobody holds it. */
const SPIN = 0.22;
/** How far the top leans toward you, so it reads as a ball and not a ring. */
const TILT = 0.32;

/** n points spread evenly over a unit sphere (the Fibonacci lattice), top to bottom. */
function lattice(n: number): P[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    return { x: Math.cos(golden * i) * r, y, z: Math.sin(golden * i) * r };
  });
}

/** A point turned by `yaw` about the vertical axis, then tipped toward you by `pitch`. +z faces you. */
function turn(p: P, yaw: number, pitch: number): P {
  const x = p.x * Math.cos(yaw) + p.z * Math.sin(yaw);
  const z = -p.x * Math.sin(yaw) + p.z * Math.cos(yaw);
  return { x, y: p.y * Math.cos(pitch) - z * Math.sin(pitch), z: p.y * Math.sin(pitch) + z * Math.cos(pitch) };
}

/** The yaw that turns a point round to your side, then the pitch that tips it level with your eye. */
const facing = (p: P) => Math.atan2(-p.x, p.z);
const level = (p: P) => Math.atan2(p.y, Math.hypot(p.x, p.z));
/** The short way round from angle a to angle b. */
const toward = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * The apps as a ball of logos, turning. Each glows underneath in its own colour; they shrink and fade
 * as they turn away, and the one facing you glows brightest and is reported with `onFront`. It spins on its own, slows to a stop under the pointer, and can
 * be dragged and flicked. `seek` turns one app to the front and holds it there. Drawn straight to the
 * DOM every frame, so React renders only when the front app changes.
 */
export function Sphere({
  apps,
  size,
  on,
  still,
  start,
  seek,
  onFront,
}: {
  apps: App[];
  /** The ball's square box, in px. */
  size: number;
  /** On screen: it turns only then. */
  on: boolean;
  /** One still frame (reduced motion, screenshots). */
  still: boolean;
  /** The app facing you at first. */
  start: number;
  /** An app to turn to the front and hold there, or -1 to spin. */
  seek: number;
  onFront: (i: number) => void;
}) {
  const points = useRef(lattice(apps.length)).current;
  const icons = useRef<(HTMLDivElement | null)[]>([]);
  const yaw = useRef(facing(points[start]));
  const pitch = useRef(TILT);
  const speed = useRef(SPIN);
  const drag = useRef<{ x: number; y: number; t: number } | null>(null);
  const hover = useRef(-1);
  const front = useRef(-1);
  const seekNow = useRef(seek);
  seekNow.current = seek;
  const report = useRef(onFront);
  report.current = onFront;
  /** An icon's size at the very front, in px; it shrinks as it turns away. */
  const icon = Math.round(Math.min(54, Math.max(40, size * 0.125)));
  const radius = size / 2 - icon / 2 - 2;

  const draw = () => {
    let nearest = 0;
    let nearestZ = -2;
    points.forEach((p, i) => {
      const q = turn(p, yaw.current, pitch.current);
      if (q.z > nearestZ) [nearest, nearestZ] = [i, q.z];
      const el = icons.current[i];
      if (!el) return;
      const t = (q.z + 1) / 2;
      const x = size / 2 + q.x * radius - icon / 2;
      const y = size / 2 - q.y * radius - icon / 2;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${0.42 + 0.58 * t})`;
      el.style.opacity = String(0.16 + 0.84 * t * t);
      el.style.zIndex = String(100 + Math.round(q.z * 50));
    });
    const lead = seekNow.current >= 0 ? seekNow.current : hover.current >= 0 ? hover.current : nearest;
    if (lead !== front.current) {
      icons.current[front.current]?.setAttribute("data-front", "false");
      icons.current[lead]?.setAttribute("data-front", "true");
      front.current = lead;
      report.current(lead);
    }
  };
  const drawNow = useRef(draw);
  drawNow.current = draw;

  // A still ball snaps to the app it's asked for; a moving one turns there in the loop below.
  useLayoutEffect(() => {
    if (still && seek >= 0) {
      yaw.current = facing(points[seek]);
      pitch.current = level(points[seek]);
    }
    drawNow.current();
  }, [size, still, seek, points]);

  useEffect(() => {
    if (still || !on) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const held = seekNow.current;
      if (held >= 0) {
        yaw.current += toward(yaw.current, facing(points[held])) * Math.min(1, dt * 6);
        pitch.current += (level(points[held]) - pitch.current) * Math.min(1, dt * 6);
        speed.current = 0;
      } else if (!drag.current) {
        speed.current += ((hover.current >= 0 ? 0 : SPIN) - speed.current) * Math.min(1, dt * 1.6);
        yaw.current += speed.current * dt;
        pitch.current += (TILT - pitch.current) * Math.min(1, dt * 1.6);
      }
      drawNow.current();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, still, points]);

  return (
    <div
      className="relative mx-auto touch-pan-y select-none active:cursor-grabbing"
      style={{ width: size, height: size, cursor: still ? undefined : "grab" }}
      onPointerDown={(e) => {
        if (still) return;
        drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = (e.clientX - d.x) / radius;
        const dt = Math.max(8, e.timeStamp - d.t) / 1000;
        yaw.current += dx;
        pitch.current = clamp(pitch.current + (e.clientY - d.y) / radius, -0.5, 1.1);
        speed.current = clamp(dx / dt, -5, 5);
        drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
    >
      {apps.map((a, i) => (
        <div
          key={a.id}
          ref={(el) => {
            icons.current[i] = el;
          }}
          data-front="false"
          className="works-orb absolute top-0 left-0 origin-center will-change-transform"
          style={{ width: icon, height: icon }}
          onPointerEnter={() => (hover.current = i)}
          onPointerLeave={() => {
            if (hover.current === i) hover.current = -1;
          }}
        >
          <span aria-hidden="true" className="works-glow" style={{ background: a.glow }} />
          <img src={a.icon} alt="" width={icon} height={icon} draggable={false} className="size-full" />
        </div>
      ))}
    </div>
  );
}
