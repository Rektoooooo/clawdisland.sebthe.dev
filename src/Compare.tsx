import { useEffect, useState } from "react";
import { Island } from "./illustrations/island/Island";
import { LedClock } from "./components/led";
import { ROW, type IslandState } from "./illustrations/island/metrics";
import { UsageHeader } from "./illustrations/island/parts";

/**
 * Dev aid for `?demo=compare&state=<name>`: the app's panel (648 + 32 wide, the camera at x 340, flush top)
 * with our island at scale 1, and the app's own capture (2x) laid over it. Both are first put on white, then
 * subtracted (mix-blend-mode: difference), so whatever does not match glows against black.
 */
const raws = import.meta.glob("../raw/*.png", { eager: true, query: "?url", import: "default" }) as Record<
  string,
  string
>;

const compact = (
  mood: "writing" | "asking" | "done",
  text: string,
  bell: number,
  sessions: number,
  clean = false,
): IslandState => ({ kind: "compact", mood, text, bell, sessions, clean });

/** A header row on the open island's black, for the states that only differ up there (StayAwake). */
function Header({ stay }: { stay: string }) {
  return (
    <div
      className="absolute bg-black"
      style={{ left: 16, top: ROW.top, width: 648, height: 60, borderRadius: 20, transform: "none" }}
    >
      <div className="font-system [-webkit-font-smoothing:auto]">
        <UsageHeader stay={stay} />
      </div>
    </div>
  );
}

type Def = {
  raw: string;
  state?: IslandState;
  highlight?: 0 | 1 | 2;
  /** macOS's grown camera pill. */
  live?: boolean;
  /** Drawn instead of the island (only the header differs). */
  header?: string;
};

const STATES: Record<string, Def> = {
  "idle-live": { raw: "collapsed-idle-live", state: { kind: "idle" }, live: true },
  "working-clean": { raw: "collapsed-working-clean", state: compact("writing", "Writing", 1, 2, true) },
  "stayawake-awake": { raw: "stayawake-awake", header: "Awake" },
  "stayawake-grace": { raw: "stayawake-grace", header: "Sleeps in 4:50" },
  permission: { raw: "permission", state: { kind: "permission" } },
  completion: { raw: "completion", state: { kind: "completion" } },
  question: { raw: "question", state: { kind: "question" } },
  plan: { raw: "plan", state: { kind: "plan" } },
  switcher: { raw: "switcher", state: { kind: "switcher" }, highlight: 1 },
  working: { raw: "collapsed-working", state: compact("writing", "Writing", 1, 2) },
  "question-pill": { raw: "collapsed-question", state: compact("asking", "Question", 2, 2) },
  done: { raw: "collapsed-done", state: compact("done", "Done", 2, 0) },
  idle: { raw: "collapsed-idle", state: { kind: "idle" } },
};

/**
 * `?demo=compare&state=wings`: a dev check for the wings' reveal. popup → compact A → compact B, 50ms apart;
 * `window.__wings()` reads the wings' opacity (it must reach 1).
 */
function WingsCheck() {
  const [state, setState] = useState<IslandState>({ kind: "permission" });
  useEffect(() => {
    const a = setTimeout(() => setState(compact("done", "Done", 0, 1)), 600);
    // A different mood changes the shape's width, so the effect runs again before the reveal.
    const b = setTimeout(() => setState(compact("writing", "Writing", 0, 1)), 650);
    return () => (clearTimeout(a), clearTimeout(b));
  }, []);
  useEffect(() => {
    (window as unknown as { __wings: () => number[] }).__wings = () =>
      [...document.querySelectorAll<HTMLElement>("[data-island] .will-change-transform")].map(
        (el) => +el.style.opacity,
      );
  }, []);
  return (
    <div id="demo" className="relative h-[120px] w-[680px] overflow-hidden bg-neutral-700">
      <Island state={state} scale={1} expandedW={648} left={16} />
    </div>
  );
}

export function Compare({ name }: { name: string }) {
  if (name === "wings") return <WingsCheck />;
  const def = STATES[name] ?? STATES.permission;
  const params = new URLSearchParams(location.search);
  const [diff, setDiff] = useState(params.get("mode") !== "normal");
  const [opacity, setOpacity] = useState(+(params.get("opacity") ?? 1));
  const src = raws[`../raw/${def.raw}.png`];
  return (
    <div>
      <div id="demo" className="relative isolate h-[580px] w-[680px] overflow-hidden bg-white">
        <img src={src} alt="" width={680} height={580} className="absolute inset-0" draggable={false} />
        <div className="absolute inset-0 bg-white" style={{ mixBlendMode: diff ? "difference" : "normal", opacity }}>
          <LedClock.Provider value={{ frozenAt: 0.7 }}>
            {def.header ? (
              <Header stay={def.header} />
            ) : (
              <Island
                state={def.state!}
                scale={1}
                expandedW={648}
                left={16}
                highlight={def.highlight}
                live={def.live}
                instant
              />
            )}
          </LedClock.Provider>
        </div>
      </div>
      {/* The app's captures have no macOS pill in them. */}
      {def.live && <style>{`[data-system-pill] { display: none; }`}</style>}
      <div data-controls className="mt-3 flex items-center gap-4 text-sm text-white">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={diff} onChange={(e) => setDiff(e.target.checked)} /> difference
        </label>
        <label className="flex items-center gap-2">
          opacity
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={opacity}
            onChange={(e) => setOpacity(+e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}
