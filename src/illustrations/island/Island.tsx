import { useRef, type CSSProperties, type ReactNode } from "react";
import { CameraPill, CompactBody, CompletionBody, IdleBody, PermissionBody } from "./parts";
import { COMPLETION_H, PERMISSION_H, PILL, ROW, shapeOf, type Compact, type IslandState } from "./metrics";

/** Room around the black layer so the spring's overshoot can show. */
const MARGIN = 14;
const MAX_H = PERMISSION_H;
/** The spring-like curve of the app's morph (0.42s, a little overshoot). */
const MORPH = "420ms cubic-bezier(0.34, 1.22, 0.5, 1)";

/**
 * One layer of content. A layer that leaves fades out first (the app's contentOut), the one that
 * arrives fades in after the shape has started to move (contentIn + delay), so two never overlap.
 */
function Layer({
  active,
  delay = 150,
  children,
  style,
}: {
  active: boolean;
  delay?: number;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      aria-hidden={!active}
      className="pointer-events-none absolute"
      style={{
        opacity: active ? 1 : 0,
        transition: active ? `opacity 200ms ease-out ${delay}ms` : "opacity 90ms ease-out",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/**
 * The live island, drawn in points around the camera at `scale`. A fixed-size black layer is clipped to
 * the state's shape (`clip-path: inset(... round r)`, so only clip-path animates) while the content
 * of each state crossfades on top.
 *
 * `expandedW` is the popup width (648 in the app); the camera sits at its centre.
 */
export function Island({
  state,
  scale,
  expandedW,
  left,
  hot,
  down,
  instant,
}: {
  state: IslandState;
  scale: number;
  expandedW: number;
  /** Left edge of the island's box in its parent, in px. */
  left: number;
  hot: boolean;
  down: boolean;
  /** Skips the morph (a frozen frame). */
  instant?: boolean;
}) {
  const E = expandedW;
  const cx = E / 2;
  const sh = shapeOf(state, E);
  // Insets of the clip inside the black layer, which spans the island plus MARGIN around it.
  const inset = `inset(${ROW.top + MARGIN}px ${cx - sh.r + MARGIN}px ${MAX_H - sh.h + MARGIN}px ${cx - sh.l + MARGIN}px round ${sh.radius}px)`;
  const tr = instant ? "none" : `clip-path ${MORPH}`;
  const compact = state.kind === "compact" ? state : null;
  const c = useLastCompact(compact);

  return (
    <div
      className="pointer-events-none absolute top-0 font-system"
      style={{ left, width: E, height: ROW.top + MAX_H, transform: `scale(${scale})`, transformOrigin: "0 0" }}
    >
      {/* Soft shadow under the shape, clipped by the same inset so it grows with it. */}
      <div
        aria-hidden="true"
        className="absolute bg-black"
        style={{
          left: -MARGIN,
          right: -MARGIN,
          top: -MARGIN + 6,
          bottom: -MARGIN - 6,
          clipPath: inset,
          transition: tr,
          filter: "blur(9px)",
          opacity: 0.4,
        }}
      />
      <div
        aria-hidden="true"
        className="absolute bg-black"
        style={{ left: -MARGIN, right: -MARGIN, top: -MARGIN, bottom: -MARGIN, clipPath: inset, transition: tr }}
      />
      <Layer active={state.kind === "idle"} style={{ left: cx - 63, top: ROW.top, width: 126, height: ROW.h }}>
        <IdleBody />
      </Layer>
      <Layer active={state.kind === "compact"} style={{ left: cx - 171.5, top: ROW.top, width: 400, height: ROW.h }}>
        <CompactBody mood={c.mood} text={c.text} bell={c.bell} sessions={c.sessions} />
      </Layer>
      <Layer
        active={state.kind === "permission"}
        delay={170}
        style={{ left: 0, top: ROW.top, width: E, height: PERMISSION_H }}
      >
        <PermissionBody hot={hot} down={down} />
      </Layer>
      <Layer
        active={state.kind === "completion"}
        delay={170}
        style={{ left: 0, top: ROW.top, width: E, height: COMPLETION_H }}
      >
        <CompletionBody />
      </Layer>
      <CameraPill cx={cx} />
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

/** A compact or idle island on its own, in a black capsule (the pills strip). */
export function StaticPill({
  state,
  scale,
}: {
  state: Exclude<IslandState, { kind: "permission" | "completion" }>;
  scale: number;
}) {
  const sh = shapeOf(state, 648);
  const w = sh.l + sh.r;
  return (
    <div className="relative font-system" style={{ width: w * scale, height: ROW.h * scale }} role="img">
      <div
        className="absolute top-0 left-0 bg-black"
        style={{
          width: w,
          height: ROW.h,
          borderRadius: ROW.h / 2,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
          boxShadow: "0 6px 16px rgb(0 0 0 / 0.45)",
        }}
      >
        {state.kind === "idle" ? (
          <IdleBody l={sh.l} />
        ) : (
          <CompactBody l={sh.l} mood={state.mood} text={state.text} bell={state.bell} sessions={state.sessions} />
        )}
        <CameraPill cx={sh.l} top={PILL.top - ROW.top} />
      </div>
    </div>
  );
}
