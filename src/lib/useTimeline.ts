import { useEffect, useRef, useState } from "react";
import { ledNow } from "../components/led";

/** What a patch may need to know: the LED clock at the moment it fires (a frozen frame knows it too). */
export type Env = { now: number };
export type Patch<S> = Partial<S> | ((env: Env, s: S) => Partial<S>);
/** Absolute milliseconds, in order: the state changes at each of them. */
export type Timeline<S> = [number, Patch<S>][];

/** A patch's changes with the live LED clock. */
export const resolve = <S>(patch: Patch<S>, s: S): Partial<S> =>
  typeof patch === "function" ? patch({ now: ledNow() }, s) : patch;

/** The state at `t` ms: every patch up to then, in order (what a frozen frame or a resume shows). */
export function stateAtOf<S>(timeline: Timeline<S>, initial: S, t: number): S {
  let s = initial;
  for (const [ms, patch] of timeline) {
    if (ms > t) continue;
    s = { ...s, ...(typeof patch === "function" ? patch({ now: ms / 1000 }, s) : patch) };
  }
  return s;
}

/**
 * Plays a timeline of state patches at absolute milliseconds, and loops it from `loopFrom` back to
 * the state at that moment when `loopMs` is reached. It plays only while `visible` and not `paused`, and
 * resumes from the elapsed time (so scrolling away and back never loses a step). `frozen` (ms) shows
 * the state at that moment and plays nothing: screenshots and reduced motion.
 */
export function useTimeline<S>({
  timeline,
  initial,
  loopFrom,
  loopMs,
  visible = true,
  paused = false,
  frozen = null,
}: {
  timeline: Timeline<S>;
  initial: S;
  loopFrom: number;
  loopMs: number;
  visible?: boolean;
  paused?: boolean;
  frozen?: number | null;
}): S {
  const at = (t: number) => stateAtOf(timeline, initial, t);
  const [s, setS] = useState<S>(() => (frozen !== null ? at(frozen) : initial));
  const [cycle, setCycle] = useState(0);
  const elapsed = useRef(0);
  const startedAt = useRef(0);
  const looped = useRef(false);

  useEffect(() => {
    if (frozen !== null) setS(at(frozen));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frozen]);

  useEffect(() => {
    if (frozen !== null || paused || !visible) return;
    startedAt.current = performance.now() - elapsed.current;
    const timers: number[] = [];
    // Patches before the resume point are already in the state; the rest are scheduled.
    for (const [t, patch] of timeline) {
      if (t < elapsed.current) continue;
      timers.push(window.setTimeout(() => setS((p) => ({ ...p, ...resolve(patch, p) })), t - elapsed.current));
    }
    timers.push(
      window.setTimeout(() => {
        looped.current = true;
        setS(at(loopFrom));
        setCycle((c) => c + 1);
      }, loopMs - elapsed.current),
    );
    return () => {
      timers.forEach(window.clearTimeout);
      if (looped.current) {
        looped.current = false;
        elapsed.current = loopFrom;
      } else {
        elapsed.current = performance.now() - startedAt.current;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frozen, paused, visible, cycle]);

  return s;
}
