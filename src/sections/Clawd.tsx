import { useEffect, useRef, useState } from "react";
import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { Eyebrow, H2, Lead } from "../components/typography";
import { Clawd as LedClawd, MOODS, MOOD_BY_ID, type MoodId } from "../components/led";
import { Island } from "../illustrations/island/Island";
import { shapeOf, type IslandState } from "../illustrations/island/metrics";
import { useOnScreen, usePrefersReducedMotion } from "../lib/motion";

/**
 * The moods, grouped by what their colour means. Usage and the pill's alerts have a colour each, so
 * those groups show every one of them.
 */
const GROUPS: { label: string; color?: string; ids: MoodId[] }[] = [
  { label: "Working", color: "#0a84ff", ids: ["thinking", "working", "writing", "searching", "compacting"] },
  // After the turn: subagents or background tasks still going (the pill's own Clawd changes colour).
  { label: "Carrying on", color: "#64d2ff", ids: ["agents", "background"] },
  { label: "Needs you", color: "#ff9f0a", ids: ["waiting", "asking", "planning", "signIn"] },
  { label: "Done", color: "#30d158", ids: ["done"] },
  // The 5-hour and weekly windows: nearly used up, used up, refilled.
  { label: "Usage", ids: ["usageWarning", "limit", "refill"] },
  { label: "Trouble", color: "#ff453a", ids: ["error", "billing"] },
  { label: "Alerts", ids: ["contextFull", "paste", "lowBattery", "hot"] },
  { label: "Resting", color: "#9a9aa0", ids: ["sleeping", "idle"] },
];
const ORDER = GROUPS.flatMap((g) => g.ids);

/**
 * What the compact island says for each mood: IslandRootView's `compactStatus` (Models.swift) words, and
 * the bell and session count the app shows (a waiting session rings and still counts as running; a
 * finished one only rings; a failed one shows neither). An alert shows its own title and detail, as the
 * app writes them (UsageAlerts.swift, AwakeEngine.swift's AwakeAlerts, IslandController.swift).
 */
const compact = (mood: MoodId, text: string, bell: number, sessions: number): IslandState => ({
  kind: "compact",
  mood,
  text,
  bell,
  sessions,
});
const alert = (mood: MoodId, title: string, detail: string): IslandState => ({
  kind: "compact",
  mood,
  text: title,
  bell: 0,
  sessions: 0,
  detail,
});
const STATE: Record<MoodId, IslandState> = {
  sleeping: { kind: "idle" },
  // Awake with nothing to do: the capsule with the Idle Clawd and no Zs (those are Sleeping's).
  idle: { kind: "idle", awake: true },
  thinking: compact("thinking", "Thinking", 0, 1),
  working: compact("working", "Running", 0, 1),
  writing: compact("writing", "Writing", 0, 1),
  waiting: compact("waiting", "Allow Edit", 1, 1),
  asking: compact("asking", "Question", 1, 1),
  planning: compact("planning", "Plan", 1, 1),
  signIn: compact("signIn", "Sign in", 0, 0),
  done: compact("done", "Done", 1, 0),
  limit: compact("limit", "Limit", 0, 0),
  usageWarning: alert("usageWarning", "5h at 80%", "resets in 1h20m"),
  refill: alert("refill", "5h refilled", "back to 0%"),
  error: compact("error", "Error", 0, 0),
  billing: compact("billing", "Billing", 0, 0),
  searching: compact("searching", "Searching", 0, 1),
  compacting: compact("compacting", "Compacting", 0, 1),
  // The turn has ended and only its subagents work: the pill's own Clawd turns light blue.
  agents: compact("agents", "2 agents", 0, 1),
  // ...or only its background shells and monitors: indigo.
  background: compact("background", "2 tasks", 0, 1),
  contextFull: alert("contextFull", "Context full", "shop · add dark mode"),
  paste: alert("paste", "Copied your reply", "press ⌘V, then ↩"),
  lowBattery: alert("lowBattery", "Battery low", "12% · sleeping now"),
  hot: alert("hot", "Mac too hot", "CPU 96° · sleeping"),
};

/** `detail` reads "when · what Clawd does". */
const split = (detail: string) => {
  const [when, does] = detail.split(" · ");
  return { when, does };
};

/** The widest the preview island gets, in points: sizes it to its panel. */
const WIDEST = Math.max(
  ...Object.values(STATE).map((s) => {
    const r = shapeOf(s, 648);
    return r.l + r.r;
  }),
);

const CYCLE_MS = 2400;
const RESUME_MS = 4500;
const E = 648;

function MoodRow({
  id,
  active,
  focusable,
  onPick,
  setRef,
}: {
  id: MoodId;
  active: boolean;
  focusable: boolean;
  onPick: () => void;
  setRef: (el: HTMLButtonElement | null) => void;
}) {
  const m = MOOD_BY_ID[id];
  return (
    <button
      ref={setRef}
      type="button"
      role="radio"
      aria-checked={active}
      tabIndex={focusable ? 0 : -1}
      data-mood={id}
      onPointerEnter={onPick}
      onFocus={onPick}
      onClick={onPick}
      className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-left text-[14px] transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-brand/70"
      style={{
        background: active ? `color-mix(in oklab, ${m.color} 14%, transparent)` : "transparent",
        boxShadow: active ? `inset 0 0 0 1px color-mix(in oklab, ${m.color} 38%, transparent)` : "none",
        color: active ? "var(--color-ink)" : "rgb(242 242 247 / 0.62)",
      }}
    >
      <span className="flex w-[26px] shrink-0 justify-center" aria-hidden="true">
        <LedClawd mood={id} pixel={3} />
      </span>
      {m.label}
    </button>
  );
}

export function Clawd() {
  const reduced = usePrefersReducedMotion();
  const [ref, on] = useOnScreen<HTMLDivElement>("0px");
  const [id, setId] = useState<MoodId>("thinking");
  const holdUntil = useRef(0);
  const rows = useRef<Record<string, HTMLButtonElement | null>>({});
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelW, setPanelW] = useState(560);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPanelW(el.clientWidth));
    setPanelW(el.clientWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The cycle: every 2.4s while on screen, unless a pointer, focus or key holds a mood.
  useEffect(() => {
    if (reduced || !on) return;
    const t = window.setInterval(() => {
      if (Date.now() < holdUntil.current) return;
      setId((cur) => ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length]);
    }, CYCLE_MS);
    return () => window.clearInterval(t);
  }, [on, reduced]);

  const pick = (next: MoodId) => {
    holdUntil.current = Number.POSITIVE_INFINITY;
    setId(next);
  };
  const release = () => (holdUntil.current = Date.now() + RESUME_MS);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step =
      e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = ORDER[(ORDER.indexOf(id) + step + ORDER.length) % ORDER.length];
    pick(next);
    rows.current[next]?.focus();
  };

  // The widest alert ("Copied your reply") still fits a 320px phone's panel at 0.6.
  const S = Math.min(1.6, Math.max(0.6, (panelW - 40) / WIDEST));
  const state = reduced ? STATE.thinking : STATE[id];

  return (
    <Section id="clawd">
      <Rail pad="none">
        <div className={cx(headerPad, "pt-14 pb-7 md:pt-16 md:pb-9")}>
          <header>
            <Eyebrow className="mb-3">Meet Clawd</Eyebrow>
            <H2 className="text-3xl sm:text-4xl md:text-[2.25rem] md:leading-[1.1]">
              A tiny LED friend with a mood for everything.
            </H2>
            <Lead className="mt-3">The colour says what he needs from you. Pick one to see it on the island.</Lead>
          </header>
        </div>
        <div className="px-5 pb-12 sm:px-6 md:px-10 md:pb-12 xl:px-12">
          <Reveal>
            <div ref={ref} className="grid gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-stretch md:gap-8">
              {/* The selected mood, where it lives. */}
              <div
                ref={panelRef}
                className="relative isolate overflow-hidden rounded-2xl border border-white/8 bg-surface px-5 pt-8 pb-7 md:order-2 md:flex md:flex-col md:justify-center"
              >
                {MOODS.map((m) => (
                  <div
                    key={m.id}
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 transition-opacity duration-[600ms] ease-out"
                    style={{
                      opacity: m.id === id ? 1 : 0,
                      background: `radial-gradient(60% 70% at 50% 0%, color-mix(in oklab, ${m.color} 22%, transparent), transparent 75%)`,
                    }}
                  />
                ))}
                <div className="relative mx-auto h-[70px]" aria-hidden="true">
                  <div className="absolute top-0 left-1/2 w-0">
                    <Island state={state} scale={S} expandedW={E} left={-(E * S) / 2} centred instant={reduced} />
                  </div>
                </div>
                <div className="mx-auto mt-6 grid max-w-sm" aria-live="polite">
                  {MOODS.map((m) => {
                    const { when, does } = split(m.detail);
                    const here = m.id === id;
                    return (
                      <div
                        key={m.id}
                        aria-hidden={!here}
                        className="col-start-1 row-start-1 transition-opacity duration-[350ms]"
                        style={{ opacity: here ? 1 : 0 }}
                      >
                        <p className="font-display text-2xl font-[450] tracking-[-0.02em] text-ink">{m.label}</p>
                        <dl className="mt-3 grid grid-cols-[3.25rem_1fr] gap-x-3 gap-y-1.5 text-[14px] leading-5">
                          <dt className="text-muted-foreground">When</dt>
                          <dd className="text-ink/85">{when}</dd>
                          <dt className="text-muted-foreground">Clawd</dt>
                          <dd className="text-ink/85">{does}</dd>
                        </dl>
                      </div>
                    );
                  })}
                </div>
              </div>
              {/* The moods, by what their colour means. */}
              <div
                role="radiogroup"
                aria-label="Clawd's moods"
                onKeyDown={onKeyDown}
                onPointerLeave={release}
                onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && release()}
                className="gap-x-6 md:order-1 md:columns-2"
              >
                {GROUPS.map((g) => (
                  <div key={g.label} className="mb-4 break-inside-avoid last:mb-0 md:mb-5">
                    <p className="mb-1 flex items-center gap-2 px-2.5 text-[11.5px] font-medium tracking-wide text-muted-foreground uppercase">
                      <span className="flex gap-1">
                        {(g.color ? [g.color] : [...new Set(g.ids.map((mid) => MOOD_BY_ID[mid].color))]).map((c) => (
                          <span key={c} className="size-1.5 rounded-full" style={{ background: c }} />
                        ))}
                      </span>
                      {g.label}
                    </p>
                    <div className="flex flex-wrap gap-1 md:flex-col md:gap-0.5">
                      {g.ids.map((mid) => (
                        <MoodRow
                          key={mid}
                          id={mid}
                          active={mid === id}
                          focusable={mid === id}
                          onPick={() => pick(mid)}
                          setRef={(el) => (rows.current[mid] = el)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </Rail>
    </Section>
  );
}
