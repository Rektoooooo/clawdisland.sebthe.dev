import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  CameraPill,
  CompactBody,
  CompletionBody,
  IdleBody,
  PermissionBody,
  PlanBody,
  QuestionBody,
  SwitcherBody,
} from "./parts";
import {
  COMPLETION_H,
  LIVE,
  MAX_H,
  PILL,
  PERMISSION_H,
  PLAN_H,
  QUESTION_H,
  ROW,
  SWITCHER_H,
  isPopup,
  shapeOf,
  type Compact,
  type IslandState,
  type Kind,
} from "./metrics";
import { SPRINGS, ShapeSpring, Spring, type Rect, type SpringCfg } from "./spring";

/** Room around the black layer so a bouncy spring's overshoot can show. */
const MARGIN = 18;
/** The popups' content sits half a point higher than the black shape's snapped edge (measured against the captures). */
const CONTENT_DY = 0;

/** The inset of the clip inside a black layer that spans the island's box plus MARGIN all round. */
function insetOf(r: Rect, cx: number) {
  const bottom = ROW.top + MAX_H - (r.top + r.h);
  return `inset(${r.top + MARGIN}px ${cx - r.r + MARGIN}px ${bottom + MARGIN}px ${cx - r.l + MARGIN}px round ${r.radius}px)`;
}

/** Theme.Motion's choice of spring for a change of shape. */
function springFor(prev: Kind, next: Kind): SpringCfg {
  if (prev === "hidden") return SPRINGS.powerOn;
  if (next === "hidden") return SPRINGS.collapse;
  if (isPopup(next)) return SPRINGS.expand;
  if (isPopup(prev)) return SPRINGS.collapse;
  if (prev === "compact" && next === "compact") return SPRINGS.resize;
  return SPRINGS.morph;
}

/** Keeps a layer's content mounted while it fades out, then drops it (the hidden ones cost nothing). */
function useMounted(active: boolean, instant: boolean) {
  const [mounted, setMounted] = useState(active);
  useEffect(() => {
    if (active) return setMounted(true);
    const id = window.setTimeout(() => setMounted(false), instant ? 0 : 450);
    return () => window.clearTimeout(id);
  }, [active, instant]);
  return mounted || active;
}

/**
 * One layer of content. A popup's content scale-fades in from the top after the shape has started to
 * move (the app's ScaleFade: 0.82 → 1, a 4px blur clearing, 0.18s after a 0.07s delay); a layer that
 * leaves fades out first, so two never overlap. `appear` is off for the compact layer, whose wings
 * slide in by themselves.
 */
function Layer({
  active,
  instant,
  popup,
  appear = true,
  children,
  style,
}: {
  active: boolean;
  instant: boolean;
  popup?: boolean;
  appear?: boolean;
  children: ReactNode;
  style: CSSProperties;
}) {
  const mounted = useMounted(active, instant);
  const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
  const transition = instant
    ? "none"
    : active
      ? appear
        ? `opacity 180ms ease-out 70ms, transform 260ms ${ease} 70ms, filter 180ms ease-out 70ms, visibility 0s`
        : "visibility 0s"
      : "opacity 90ms ease-out, transform 120ms ease-out, filter 90ms ease-out, visibility 0s linear 120ms";
  return (
    <div
      aria-hidden={!active}
      className="pointer-events-none absolute"
      style={{
        opacity: active ? 1 : 0,
        visibility: active ? "visible" : "hidden",
        transform: popup ? `scale(${active ? 1 : 0.82})` : undefined,
        transformOrigin: "50% 0",
        filter: popup && !active ? "blur(4px)" : "none",
        transition,
        ...style,
      }}
    >
      {mounted ? children : null}
    </div>
  );
}

const FIRST: Compact = { mood: "thinking", text: "Thinking", bell: 0, sessions: 1 };

/** Keeps showing the last compact content while its layer fades out, so the text doesn't change mid-fade. */
function useLastCompact(now: Compact | null) {
  const ref = useRef<Compact>(FIRST);
  if (now) ref.current = now;
  return ref.current;
}

type Engine = {
  shape: ShapeSpring;
  wingL: Spring;
  wingR: Spring;
  bounce: Spring;
  /** 0 → 1 while macOS's camera pill is grown (a live activity). */
  live: Spring;
  raf: number;
  last: number;
  prev: Kind;
};

/**
 * The live island, drawn in points around the camera at `scale`. A fixed-size black layer is clipped to
 * the state's shape (`clip-path: inset(... round r)`), and a spring solver steps that shape once per
 * animation frame and writes it straight to the DOM: nothing re-renders while it moves, and a change
 * that arrives mid-way continues from the current position and velocity. The contents of each state
 * ride on top: popups scale-fade in from the top, the compact wings slide out of the camera, a changed
 * status pushes in from below, and `bounce` gives the whole island the app's attention bounce.
 *
 * `expandedW` is the popup width (648 in the app); the camera sits at its centre.
 */
export function Island({
  state,
  scale,
  expandedW,
  left,
  bounce = 0,
  bootAt,
  hot = false,
  down = false,
  highlight = 1,
  hover = -1,
  live = false,
  centred = false,
  instant = false,
}: {
  state: IslandState;
  scale: number;
  expandedW: number;
  /** Left edge of the island's box in its parent, in px. */
  left: number;
  /** Counts attention bounces: every change plays one. */
  bounce?: number;
  /** Launch: Clawd's LEDs light up one by one from this moment (the LED clock, seconds). */
  bootAt?: number;
  hot?: boolean;
  down?: boolean;
  /** Which row of the switcher is highlighted. */
  highlight?: 0 | 1 | 2;
  /** Which question option the pointer is over (-1: none). */
  hover?: number;
  /**
   * macOS's grown camera pill (a live activity: the mic in a call, a recording): the pill widens and
   * shows its dot, the clear zone widens with it and the wings move out, spring-animated. Only the
   * sleeping and compact islands follow it (the app's popups don't change).
   */
  live?: boolean;
  /**
   * Centres the island's visible box on `left + expandedW / 2 × scale` instead of the camera: the compact
   * wings are lopsided (status left, count right), which looks off where no menu bar text balances it.
   * The offset follows the shape spring every frame, so it re-centres as the island morphs.
   */
  centred?: boolean;
  /** Skips every animation (a frozen frame, reduced motion). */
  instant?: boolean;
}) {
  const E = expandedW;
  const cx = E / 2;
  const cxRef = useRef(cx);
  cxRef.current = cx;
  const target = shapeOf(state, E, live);
  const kind = state.kind;

  const blackRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const wingLRef = useRef<HTMLDivElement>(null);
  const wingRRef = useRef<HTMLDivElement>(null);
  const bounceRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const centredRef = useRef(centred);
  centredRef.current = centred;
  const scaleRef = useRef(scale);
  scaleRef.current = scale;
  const idleLRef = useRef<HTMLDivElement>(null);
  const idleRRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const eng = useRef<Engine | null>(null);
  const initial = useRef("");
  const initialShift = useRef("");
  if (!eng.current) {
    eng.current = {
      shape: new ShapeSpring(target),
      wingL: new Spring(1),
      wingR: new Spring(1),
      bounce: new Spring(1),
      live: new Spring(live ? 1 : 0),
      raf: 0,
      last: 0,
      prev: kind,
    };
    initial.current = insetOf(target, cx);
    initialShift.current = centred ? `${((target.l - target.r) / 2) * scale}px 0` : "";
  }

  function write() {
    const e = eng.current!;
    const clip = insetOf(e.shape.rect, cxRef.current);
    if (rootRef.current) {
      const r = e.shape.rect;
      rootRef.current.style.translate = centredRef.current ? `${((r.l - r.r) / 2) * scaleRef.current}px 0` : "";
    }
    if (blackRef.current) blackRef.current.style.clipPath = clip;
    if (shadowRef.current) shadowRef.current.style.clipPath = clip;
    // A grown pill pushes the wings out (and a hair up: the row is taller and starts higher).
    const lv = e.live.x;
    const dy = -0.75 * lv;
    const wing = (el: HTMLDivElement | null, w: number, dx: number, out: number) => {
      if (!el) return;
      el.style.transform = `translate(${(1 - w) * dx + out * lv}px, ${dy}px)`;
      el.style.opacity = String(Math.min(1, Math.max(0, w * 1.6)));
    };
    wing(wingLRef.current, e.wingL.x, 36, -LIVE.shift);
    wing(wingRRef.current, e.wingR.x, -36, LIVE.shift);
    const slide = (el: HTMLDivElement | null, x: number) => {
      if (el) el.style.transform = `translate(${x * lv}px, ${dy}px)`;
    };
    slide(idleLRef.current, -LIVE.pill.left);
    slide(idleRRef.current, LIVE.pill.right);
    const pill = pillRef.current;
    if (pill) {
      const P = LIVE.pill;
      const cx = cxRef.current;
      pill.style.left = `${cx - PILL.w / 2 - P.left * lv}px`;
      pill.style.width = `${PILL.w + (P.left + P.right) * lv}px`;
      pill.style.top = `${PILL.top - P.rise * lv}px`;
      pill.style.height = `${PILL.h + (P.rise + P.drop) * lv}px`;
    }
    if (dotRef.current) dotRef.current.style.opacity = String(Math.min(1, Math.max(0, (lv - 0.35) * 1.6)));
    if (bounceRef.current) {
      bounceRef.current.style.transform = `scale(${e.bounce.x})`;
      // A centred island bounces about the middle of what you see, so it stays centred while it pops.
      if (centredRef.current) {
        const r = e.shape.rect;
        bounceRef.current.style.transformOrigin = `${cxRef.current + (r.r - r.l) / 2}px ${8.5 + 15.5}px`;
      }
    }
  }

  function frame(now: number) {
    const e = eng.current!;
    const dt = e.last ? (now - e.last) / 1000 : 1 / 60;
    e.last = now;
    e.shape.step(dt);
    e.wingL.step(dt);
    e.wingR.step(dt);
    e.bounce.step(dt);
    e.live.step(dt);
    write();
    if (e.shape.resting && e.wingL.resting && e.wingR.resting && e.bounce.resting && e.live.resting) {
      e.raf = 0;
      e.last = 0;
    } else e.raf = requestAnimationFrame(frame);
  }
  function kick() {
    const e = eng.current!;
    if (!e.raf) e.raf = requestAnimationFrame(frame);
  }

  // A new state: the shape springs to it (or jumps, when nothing may move).
  const signature = `${kind}|${cx}|${target.l}|${target.r}|${target.top}|${target.h}`;
  useLayoutEffect(() => {
    const e = eng.current!;
    const prev = e.prev;
    e.prev = kind;
    const timers: number[] = [];
    if (instant) {
      e.shape.jump(target);
      e.wingL.jump(1);
      e.wingR.jump(1);
      e.live.jump(live ? 1 : 0);
      write();
      return;
    }
    e.shape.to(target, springFor(prev, kind));
    if (kind === "compact" && prev !== "compact") {
      // The wings wait for the shape to start growing, then slide out of the camera.
      const delay = prev === "hidden" || isPopup(prev) ? 160 : 0;
      e.wingL.jump(0);
      e.wingR.jump(0);
      write();
      timers.push(window.setTimeout(() => (e.wingL.to(1, SPRINGS.wing), kick()), delay));
      timers.push(window.setTimeout(() => (e.wingR.to(1, SPRINGS.wing), kick()), delay + 40));
    } else if (kind === "compact" && (e.wingL.target < 1 || e.wingR.target < 1)) {
      // A change that came before the delayed reveal fired cleared its timers: reveal now, never leave empty wings.
      e.wingL.to(1, SPRINGS.wing);
      e.wingR.to(1, SPRINGS.wing);
    }
    kick();
    return () => timers.forEach(window.clearTimeout);
  }, [signature, instant]);

  useLayoutEffect(() => write(), [centred, scale]);

  // macOS's pill grows or shrinks: the wings move with the same spring as a resize.
  useLayoutEffect(() => {
    const e = eng.current!;
    if (instant) e.live.jump(live ? 1 : 0);
    else e.live.to(live ? 1 : 0, SPRINGS.resize);
    kick();
    write();
  }, [live, instant]);

  // Attention: the whole island pops to 1.07 and settles back, from the middle of the pill.
  const seenBounce = useRef(bounce);
  useEffect(() => {
    // Only a new bounce plays: a timeline that loops resets its counter, which is no attention.
    const fresh = bounce > seenBounce.current;
    seenBounce.current = bounce;
    if (!fresh || instant) return;
    const e = eng.current!;
    e.bounce.to(1.07, SPRINGS.bounce);
    kick();
    const id = window.setTimeout(() => (e.bounce.to(1, SPRINGS.bounce), kick()), 120);
    return () => window.clearTimeout(id);
  }, [bounce, instant]);

  useEffect(
    () => () => {
      const e = eng.current;
      if (!e) return;
      cancelAnimationFrame(e.raf);
      e.raf = 0;
      e.last = 0;
    },
    [],
  );

  const c = useLastCompact(kind === "compact" ? (state as Compact) : null);
  // Kept while the sleeping layer fades out, like the compact content.
  const awakeRef = useRef(false);
  if (state.kind === "idle") awakeRef.current = !!state.awake;
  const awake = awakeRef.current;
  const pillMid = 8.5 + 15.5;

  return (
    <div
      ref={rootRef}
      data-island
      className="pointer-events-none absolute top-0 font-system [-webkit-font-smoothing:auto]"
      style={{
        left,
        width: E,
        height: ROW.top + MAX_H,
        transform: `scale(${scale})`,
        transformOrigin: "0 0",
        translate: initialShift.current || undefined,
      }}
    >
      <div ref={bounceRef} className="absolute inset-0" style={{ transformOrigin: `${cx}px ${pillMid}px` }}>
        {/* Soft shadow under the shape, clipped by the same inset so it grows with it. */}
        <div
          aria-hidden="true"
          className="absolute"
          style={{
            left: -MARGIN,
            right: -MARGIN,
            top: -MARGIN + 5,
            bottom: -MARGIN - 5,
            filter: "blur(7px)",
            opacity: isPopup(kind) ? 0.28 : 0,
            transition: instant ? "none" : "opacity 200ms ease-out",
          }}
        >
          <div ref={shadowRef} className="absolute inset-0 bg-black" style={{ clipPath: initial.current }} />
        </div>
        <div
          ref={blackRef}
          aria-hidden="true"
          className="absolute bg-black"
          style={{ left: -MARGIN, right: -MARGIN, top: -MARGIN, bottom: -MARGIN, clipPath: initial.current }}
        />
        <Layer
          active={kind === "idle"}
          instant={instant}
          style={{ left: cx - 63, top: ROW.top, width: 126, height: ROW.h }}
        >
          <IdleBody bootAt={bootAt} awake={awake} leftRef={idleLRef} rightRef={idleRRef} />
        </Layer>
        <Layer
          active={kind === "compact"}
          instant={instant}
          appear={false}
          style={{ left: 0, top: ROW.top, width: E, height: ROW.h }}
        >
          <CompactBody
            cx={cx}
            mood={c.mood}
            text={c.text}
            bell={c.bell}
            sessions={c.sessions}
            bootAt={bootAt}
            clean={c.clean}
            detail={c.detail}
            leftRef={wingLRef}
            rightRef={wingRRef}
          />
        </Layer>
        {(
          [
            ["permission", PERMISSION_H, <PermissionBody hot={hot} down={down} />],
            ["question", QUESTION_H, <QuestionBody hover={hover} />],
            ["plan", PLAN_H, <PlanBody />],
            ["switcher", SWITCHER_H, <SwitcherBody at={highlight} />],
            ["completion", COMPLETION_H, <CompletionBody />],
          ] as const
        ).map(([k, h, body]) => (
          <Layer
            key={k}
            active={kind === k}
            instant={instant}
            popup
            style={{ left: 0, top: ROW.top + CONTENT_DY, width: E, height: h }}
          >
            {body}
          </Layer>
        ))}
        <CameraPill cx={cx} pillRef={pillRef} dotRef={dotRef} />
      </div>
    </div>
  );
}
