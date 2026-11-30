import { useState } from "react";
import { Island } from "./illustrations/island/Island";
import { LedClock } from "./components/led";
import type { IslandState } from "./illustrations/island/metrics";

/**
 * Dev aid for `?demo=compare&state=<name>`: the app's panel (648 + 32 wide, the camera at x 340, flush top)
 * with our island at scale 1, and the app's own capture (2x) laid over it. Both are first put on white, then
 * subtracted (mix-blend-mode: difference), so whatever does not match glows against black.
 */
const raws = import.meta.glob("../raw/*.png", { eager: true, query: "?url", import: "default" }) as Record<
  string,
  string
>;

const compact = (mood: "writing" | "asking" | "done", text: string, bell: number, sessions: number): IslandState => ({
  kind: "compact",
  mood,
  text,
  bell,
  sessions,
});

const STATES: Record<string, { raw: string; state: IslandState; highlight?: 0 | 1 | 2 }> = {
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

export function Compare({ name }: { name: string }) {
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
            <Island state={def.state} scale={1} expandedW={648} left={16} highlight={def.highlight} instant />
          </LedClock.Provider>
        </div>
      </div>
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
