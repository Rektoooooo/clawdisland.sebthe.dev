import { createContext, useContext, useEffect, useState, type RefObject } from "react";
import { useOnScreen, usePrefersReducedMotion } from "../../lib/motion";

/**
 * One shared ~30fps ticker for every animated LED on the page (like the app's TimelineView at 1/30s).
 * Components only subscribe while they are on screen, and the ticker stops when nobody listens.
 */
type Listener = (t: number) => void;
const listeners = new Set<Listener>();
let raf = 0;
let last = 0;

function frame(now: number) {
  raf = requestAnimationFrame(frame);
  if (now - last < 30) return;
  last = now;
  const t = now / 1000;
  listeners.forEach((l) => l(t));
}

function subscribe(l: Listener) {
  listeners.add(l);
  if (listeners.size === 1) raf = requestAnimationFrame(frame);
  return () => {
    listeners.delete(l);
    if (listeners.size === 0) cancelAnimationFrame(raf);
  };
}

/** A fixed moment to draw when nothing may move (reduced motion): eyes open, a readable pose. */
export const STILL_T = 0.7;

/** Lets a parent (the hero) freeze or pause every LED inside it. */
export const LedClock = createContext<{ frozenAt?: number; paused?: boolean }>({});

/** The LED clock's "now", for a timeline that wants to start something (Clawd's boot) at this moment. */
export const ledNow = () => performance.now() / 1000;

/**
 * Seconds on the shared clock; `ref` goes on the element so the loop only runs while it is visible.
 * `still` is the moment drawn for reduced motion (a mood with its own still frame passes it).
 */
export function useLedTime<T extends Element>(still = STILL_T): [RefObject<T | null>, number] {
  const { frozenAt, paused } = useContext(LedClock);
  const reduced = usePrefersReducedMotion();
  const [ref, on] = useOnScreen<T>("120px");
  const [t, setT] = useState(() => performance.now() / 1000);
  const stopped = frozenAt !== undefined || reduced;
  useEffect(() => {
    if (stopped || paused || !on) return;
    return subscribe(setT);
  }, [stopped, paused, on]);
  return [ref, frozenAt ?? (reduced ? still : t)];
}
