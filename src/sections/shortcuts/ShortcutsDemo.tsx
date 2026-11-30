import { useCallback, useEffect, useRef, useState } from "react";
import { LedClock } from "../../components/led";
import { useOnScreen, usePrefersReducedMotion } from "../../lib/motion";
import { useTimeline, type Timeline } from "../../lib/useTimeline";
import { Island } from "../../illustrations/island/Island";
import { PERMISSION_H, ROW, type IslandState } from "../../illustrations/island/metrics";
import "./shortcuts.css";

/** The table rows the demo can light. */
export type RowId = "switch" | "allow" | "deny" | "always" | "pick" | "submit" | "close" | "settings";
type KeyId = "ctrl" | "g" | "y" | "n" | "a" | "up" | "down" | "return" | "esc";

type S = {
  island: IslandState;
  highlight: 0 | 1 | 2;
  down: KeyId[];
  row: RowId | null;
  caption: string;
  bounce: number;
};

const WRITING: IslandState = { kind: "compact", mood: "writing", text: "Writing", bell: 0, sessions: 1 };
const ASK: IslandState = { kind: "permission" };
const SWITCHER: IslandState = { kind: "switcher" };
const START: S = {
  island: WRITING,
  highlight: 0,
  down: [],
  row: null,
  caption: "Claude is writing in the background",
  bounce: 0,
};

/** The real flow: open the switcher, step down twice, jump; then a permission appears and ⌃Y allows it. */
const TIMELINE: Timeline<S> = [
  [0, START],
  [1300, { down: ["ctrl", "g"], row: "switch", caption: "⌃G opens the switcher" }],
  [1400, { island: SWITCHER, highlight: 0 }],
  [1700, { down: [] }],
  [2700, { down: ["down"], highlight: 1, caption: "↓ moves the highlight" }],
  [2900, { down: [] }],
  [3700, { down: ["down"], highlight: 2 }],
  [3900, { down: [] }],
  [4900, { down: ["return"], caption: "↩ jumps to that session" }],
  [5000, { island: WRITING }],
  [5200, { down: [], row: null }],
  [6700, (_e, s) => ({ island: ASK, caption: "Claude asks for permission", bounce: s.bounce + 1 })],
  [8000, { down: ["ctrl", "y"], row: "allow", caption: "⌃Y allows it" }],
  [8150, { island: WRITING }],
  [8350, { down: [] }],
  [8800, { row: null, caption: "Claude is writing in the background" }],
];
const LOOP_MS = 10600;
const STILL_MS = 3000;
const RESUME_MS = 5000;
const E = 648;

const CAPS: { id: KeyId; label: string; text: string }[][] = [
  [
    { id: "ctrl", label: "control", text: "⌃" },
    { id: "g", label: "G", text: "G" },
    { id: "y", label: "allow", text: "Y" },
    { id: "n", label: "deny", text: "N" },
    { id: "a", label: "always", text: "A" },
  ],
  [
    { id: "up", label: "up", text: "↑" },
    { id: "down", label: "down", text: "↓" },
    { id: "return", label: "jump", text: "↩" },
    { id: "esc", label: "close", text: "esc" },
  ],
];

/**
 * A live island with big keycaps under it: it loops the real shortcut flow, and takes over for your own
 * keys while you try them (⌃G, ↑ ↓ ↩ Esc over the demo, ⌃Y ⌃N ⌃A). The loop resumes a few seconds after the
 * last key.
 */
export function ShortcutsDemo({ onRow }: { onRow: (row: RowId | null) => void }) {
  const reduced = usePrefersReducedMotion();
  const [ref, on] = useOnScreen<HTMLDivElement>("0px");
  const [manual, setManual] = useState<S | null>(null);
  const timer = useRef(0);
  const letGo = useRef(0);
  const near = useRef(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(560);

  const tl = useTimeline<S>({
    timeline: TIMELINE,
    initial: START,
    loopFrom: 0,
    loopMs: LOOP_MS,
    visible: on,
    paused: manual !== null,
    frozen: reduced ? STILL_MS : null,
  });
  const s = manual ?? tl;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    setW(el.clientWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => onRow(s.row), [s.row, onRow]);

  /** A key of the viewer's: shows the step (the key pressed, the island answering), then lets go. */
  const drive = useCallback((patch: Partial<S> & { down: KeyId[] }, base: S) => {
    window.clearTimeout(timer.current);
    const next = { ...base, ...patch };
    setManual(next);
    window.setTimeout(() => setManual((m) => (m ? { ...m, down: [], row: null } : m)), 220);
    timer.current = window.setTimeout(() => setManual(null), RESUME_MS);
  }, []);

  const cur = useRef(s);
  cur.current = s;

  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      const s0 = cur.current;
      const k = e.key.toLowerCase();
      const open = s0.island.kind === "switcher";
      const asking = s0.island.kind === "permission";
      if (e.ctrlKey && !e.metaKey && !e.altKey && ["g", "y", "n", "a"].includes(k)) {
        // Ours and harmless: a browser does nothing useful with these on a Mac.
        e.preventDefault();
        if (k === "g") {
          const highlight = open ? (((s0.highlight + 1) % 3) as 0 | 1 | 2) : 0;
          drive(
            {
              down: ["ctrl", "g"],
              row: "switch",
              island: SWITCHER,
              highlight,
              caption: open ? "⌃G moves to the next session" : "⌃G opens the switcher",
            },
            s0,
          );
        } else if (!asking) {
          drive(
            {
              down: ["ctrl", k as KeyId],
              island: ASK,
              row: k === "y" ? "allow" : k === "n" ? "deny" : "always",
              caption: "Claude asks for permission: press again",
            },
            s0,
          );
        } else {
          const row = k === "y" ? "allow" : k === "n" ? "deny" : "always";
          const caption = k === "y" ? "⌃Y allows it" : k === "n" ? "⌃N denies it" : "⌃A always allows it";
          drive({ down: ["ctrl", k as KeyId], island: WRITING, row, caption }, s0);
        }
        return;
      }
      // Arrows, Enter and Esc are left alone unless the pointer or focus is on the demo and it has something to do.
      if (!near.current || e.ctrlKey || e.metaKey || e.altKey) return;
      if (open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        const d = e.key === "ArrowDown" ? 1 : -1;
        drive(
          {
            down: [d === 1 ? "down" : "up"],
            row: "switch",
            highlight: ((s0.highlight + d + 3) % 3) as 0 | 1 | 2,
            caption: "Moves the highlight",
          },
          s0,
        );
      } else if (open && e.key === "Enter") {
        e.preventDefault();
        drive({ down: ["return"], row: "switch", island: WRITING, caption: "↩ jumps to that session" }, s0);
      } else if ((open || asking) && e.key === "Escape") {
        e.preventDefault();
        drive({ down: ["esc"], row: "close", island: WRITING, caption: "Esc closes the island" }, s0);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [on, drive]);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(letGo.current);
    },
    [],
  );

  const S_ = Math.min(0.95, Math.max(0.4, (W - 24) / E));
  const down = new Set(s.down);

  return (
    <div
      ref={ref}
      tabIndex={0}
      role="group"
      aria-label="Shortcut demo: press the keys to try them"
      onPointerEnter={() => (near.current = true)}
      onPointerLeave={() => (near.current = false)}
      onFocus={() => (near.current = true)}
      onBlur={() => (near.current = false)}
      className="rounded-2xl border border-white/8 bg-surface p-2.5 outline-none focus-visible:ring-2 focus-visible:ring-brand/70"
    >
      <div
        ref={boxRef}
        className="relative overflow-hidden rounded-xl"
        style={{
          height: (ROW.top + PERMISSION_H) * S_ + 52,
          background: "radial-gradient(110% 80% at 50% -10%, rgb(217 119 87 / 0.16), transparent 62%), #08080b",
          boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.06)",
        }}
      >
        <div className="absolute top-3 left-1/2 w-0" aria-hidden="true">
          <LedClock.Provider value={{ frozenAt: reduced ? 0.7 : undefined, paused: !on }}>
            <Island
              state={s.island}
              scale={S_}
              expandedW={E}
              left={-(E * S_) / 2}
              bounce={s.bounce}
              highlight={s.highlight}
              centred
              instant={reduced}
            />
          </LedClock.Provider>
        </div>
        <div className="absolute inset-x-0 bottom-3 flex justify-center">
          <span
            key={s.caption}
            aria-live="polite"
            className="caption-in rounded-full bg-white/[0.06] px-3 py-1 text-[12px] font-medium text-white/70 ring-1 ring-white/10"
          >
            {s.caption}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-start justify-center gap-x-6 gap-y-5 px-2 pt-6 pb-4" aria-hidden="true">
        {CAPS.map((group, i) => (
          <div key={i} className="flex gap-2.5">
            {group.map((c) => (
              <div key={c.id} className="flex flex-col items-center">
                <span className="kcap" data-down={down.has(c.id)}>
                  {c.text}
                </span>
                <span className="kcap-label">{c.label}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
