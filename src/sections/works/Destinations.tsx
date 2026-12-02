import type { CSSProperties, ReactNode } from "react";
import { cx } from "../../components/layout";
import { Window } from "../../illustrations/desktop/Window";
import type { AppId } from "./apps";

const CORAL = "#d97757";

/** Where a jump lands: a coral ring that settles onto the tab, split, pane or session. */
function Lit({ on, radius = 6, inset = 0 }: { on: boolean; radius?: number; inset?: number }) {
  if (!on) return null;
  return (
    <span
      aria-hidden="true"
      className="works-lit pointer-events-none absolute z-10"
      style={{
        inset,
        borderRadius: radius,
        boxShadow: `inset 0 0 0 1.5px ${CORAL}, 0 0 0 3px rgb(217 119 87 / 0.2), 0 0 18px rgb(217 119 87 / 0.25)`,
      }}
    />
  );
}

/** A native tab bar under the title bar: equal tabs, the selected one in the window's own colour. */
function Tabs({
  names,
  active,
  lit = -1,
  bar,
  selected,
}: {
  names: string[];
  active: number;
  lit?: number;
  bar: string;
  selected: string;
}) {
  return (
    <div className="flex h-6 items-stretch border-b border-black/50 text-[10.5px]" style={{ background: bar }}>
      {names.map((n, i) => (
        <div
          key={n}
          className="relative flex flex-1 items-center justify-center border-r border-black/40 last:border-r-0"
          style={{
            background: i === active ? selected : "transparent",
            color: i === active ? "rgb(255 255 255 / 0.88)" : "rgb(255 255 255 / 0.42)",
            transition: "background 220ms ease-out, color 220ms ease-out",
          }}
        >
          {n}
          <Lit on={lit === i} radius={4} inset={2} />
        </div>
      ))}
    </div>
  );
}

const MONO = "font-system-mono text-[10px] leading-[15px]";
const Dot = () => <span style={{ color: CORAL }}>⏺</span>;

/** Claude Code at work in a terminal: two tool lines and the prompt. */
function ClaudeCode({ className }: { className?: string }) {
  return (
    <div className={cx(MONO, "flex flex-col gap-[3px] px-2.5 py-2 text-white/85 *:truncate", className)}>
      <div>
        <Dot /> Update(src/theme.ts)
      </div>
      <div className="text-white/40">{"\u00a0\u00a0⎿\u00a0\u00a0Updated 2 lines"}</div>
      <div>
        <Dot /> Running the tests…
      </div>
      <div className="mt-1 text-white/55">{">"}</div>
    </div>
  );
}

/** A plain shell: a dev server's output, or a prompt. */
function Shell({ lines, className }: { lines: string[]; className?: string }) {
  return (
    <div className={cx(MONO, "flex flex-col gap-[3px] px-2.5 py-2 text-white/55", className)}>
      {lines.map((l, i) => (
        <div key={i} className="whitespace-pre">
          {l}
        </div>
      ))}
    </div>
  );
}

const DEV = ["~ % npm run dev", "  ready on :3000", "  GET /login 200"];
const ZSH = ["~ % git status", "  On branch main", "~ %"];

type Props = { tab: boolean; lit: boolean };

/** Terminal: the session's tab is selected. */
function TerminalApp({ tab, lit }: Props) {
  return (
    <>
      <Tabs names={["zsh", "api", "logs"]} active={tab ? 1 : 0} lit={lit ? 1 : -1} bar="#232326" selected="#1d1d20" />
      {tab ? <ClaudeCode /> : <Shell lines={ZSH} />}
    </>
  );
}

/** A tab split in two, the session in the second split. `dim` fades the split you weren't sent to. */
function Split({
  vertical,
  lit,
  divider,
  first,
}: {
  vertical: boolean;
  lit: boolean;
  divider: string;
  first: ReactNode;
}) {
  return (
    <div className={cx("flex h-full", vertical ? "flex-row" : "flex-col")}>
      <div
        className={cx(
          "min-h-0 min-w-0 overflow-hidden transition-opacity duration-300",
          vertical ? "flex-1" : "flex-[0.8]",
        )}
        style={{ opacity: lit ? 0.5 : 1 }}
      >
        {first}
      </div>
      <div style={{ background: divider, [vertical ? "width" : "height"]: 1 } as CSSProperties} />
      <div className={cx("relative min-h-0 min-w-0 overflow-hidden", vertical ? "flex-1" : "flex-[1.2]")}>
        <ClaudeCode />
        <Lit on={lit} radius={3} inset={2} />
      </div>
    </div>
  );
}

/** iTerm2: the session's tab, then its split (side by side). */
function ITerm({ tab, lit }: Props) {
  return (
    <>
      <Tabs names={["zsh", "api", "logs"]} active={tab ? 1 : 0} bar="#161616" selected="#000" />
      <div style={{ height: 162 }}>
        {tab ? <Split vertical lit={lit} divider="#3a3a3a" first={<Shell lines={DEV} />} /> : <Shell lines={ZSH} />}
      </div>
    </>
  );
}

/** Ghostty: the session's tab, then its split (one above the other). */
function Ghostty({ tab, lit }: Props) {
  return (
    <>
      <Tabs names={["zsh", "api", "logs"]} active={tab ? 1 : 0} bar="#191a22" selected="#22232d" />
      <div style={{ height: 162 }}>
        {tab ? (
          <Split vertical={false} lit={lit} divider="#3b3d4a" first={<Shell lines={DEV} />} />
        ) : (
          <Shell lines={ZSH} />
        )}
      </div>
    </>
  );
}

/** tmux in a terminal tab: its window (the status line) and pane, and the tab that shows it. */
function Tmux({ tab, lit }: Props) {
  const win = lit ? 1 : 0;
  return (
    <>
      <Tabs names={["zsh", "tmux", "logs"]} active={tab ? 1 : 0} bar="#232326" selected="#1d1d20" />
      {tab ? (
        <div className="flex flex-col" style={{ height: 162 }}>
          <div className="flex min-h-0 flex-1">
            {lit ? (
              <>
                <Shell lines={DEV} className="min-w-0 flex-1 opacity-60" />
                <div style={{ width: 1, background: "#1bb91f" }} />
                <div className="relative min-w-0 flex-1">
                  <ClaudeCode />
                  <Lit on radius={3} inset={2} />
                </div>
              </>
            ) : (
              <Shell lines={ZSH} className="flex-1" />
            )}
          </div>
          <div
            className={cx(MONO, "flex h-[15px] items-center gap-2 px-1.5 text-black")}
            style={{ background: "#1bb91f" }}
          >
            <span>[api]</span>
            {["0:zsh", "1:claude", "2:logs"].map((w, i) => (
              <span key={w} style={{ fontWeight: i === win ? 700 : 400 }}>
                {w}
                {i === win ? "*" : ""}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <Shell lines={ZSH} />
      )}
    </>
  );
}

/**
 * VS Code (Dark Modern): the file Claude is editing above, the terminal panel below with its list of
 * terminals on the right. The jump selects the terminal running the session and lights it.
 */
function VSCode({ tab, lit }: Props) {
  const terminals = ["zsh", "claude", "node"];
  const at = tab ? 1 : 0;
  const code = (w: string, c: string) => <span className="h-1.5 rounded-full" style={{ width: w, background: c }} />;
  return (
    <div className="flex font-system" style={{ height: 186 }}>
      {/* The activity bar, Explorer selected. */}
      <div className="flex w-[22px] shrink-0 flex-col items-center gap-2 border-r border-[#2b2b2b] pt-2">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="size-[9px] rounded-[2px]"
            style={{ background: i === 0 ? "rgb(255 255 255 / 0.6)" : "rgb(255 255 255 / 0.22)" }}
          />
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-5 shrink-0 items-stretch border-b border-[#2b2b2b] text-[9.5px]">
          <span className="flex items-center border-t border-t-[#0078d4] bg-[#1f1f1f] px-2.5 text-white/85">
            theme.ts
          </span>
          <span className="flex items-center px-2.5 text-white/40">settings.tsx</span>
        </div>
        <div className="flex shrink-0 flex-col gap-[7px] bg-[#1f1f1f] px-3 py-2.5" style={{ height: 40 }}>
          <div className="flex gap-1.5">
            {code("18%", "rgb(199 146 234 / 0.55)")}
            {code("30%", "rgb(130 170 255 / 0.5)")}
          </div>
          <div className="flex gap-1.5 pl-3">
            {code("26%", "rgb(255 255 255 / 0.2)")}
            {code("34%", "rgb(195 232 141 / 0.45)")}
          </div>
        </div>
        <div className="flex h-[18px] shrink-0 items-center gap-3 border-t border-[#2b2b2b] px-2.5 text-[8px] tracking-wide text-white/40">
          <span>PROBLEMS</span>
          <span>OUTPUT</span>
          <span className="text-white/85 underline decoration-white/70 underline-offset-[3px]">TERMINAL</span>
        </div>
        <div className="flex min-h-0 flex-1">
          <div className="relative min-w-0 flex-1 overflow-hidden">
            {tab ? <ClaudeCode /> : <Shell lines={ZSH} />}
            <Lit on={lit} radius={3} inset={2} />
          </div>
          <div className="flex w-[62px] shrink-0 flex-col gap-0.5 border-l border-[#2b2b2b] px-1 pt-1">
            {terminals.map((t, i) => (
              <div
                key={t}
                className="flex items-center gap-1 rounded-[3px] px-1 py-[2px] text-[9px]"
                style={{
                  background: i === at ? "rgb(255 255 255 / 0.09)" : "transparent",
                  color: i === at ? "rgb(255 255 255 / 0.88)" : "rgb(255 255 255 / 0.45)",
                  transition: "background 220ms ease-out, color 220ms ease-out",
                }}
              >
                <span className="font-system-mono text-[7.5px] opacity-70">&gt;_</span>
                {t}
              </div>
            ))}
          </div>
        </div>
        <div className="flex h-4 shrink-0 items-center gap-2 border-t border-[#2b2b2b] text-[8.5px] text-white/45">
          <span className="h-full w-[22px] bg-[#0078d4]" />
          <span>main</span>
        </div>
      </div>
    </div>
  );
}

/** The Claude app: its sidebar, the session selected and open. */
function ClaudeApp({ tab, lit }: Props) {
  const items = ["blog · rss feed", "shop · add dark mode", "ios · release notes"];
  const at = tab ? 1 : 0;
  return (
    <div className="flex font-system" style={{ height: 186 }}>
      <div className="flex w-[118px] shrink-0 flex-col gap-0.5 px-1.5 pt-1" style={{ background: "#1f1e1d" }}>
        <div className="px-1.5 pb-1 text-[10px] text-white/70">+ New chat</div>
        <div className="px-1.5 pb-0.5 text-[9px] text-white/35">Code</div>
        {items.map((t, i) => (
          <div
            key={t}
            className="relative truncate rounded-[5px] px-1.5 py-[3px] text-[9.5px]"
            style={{
              background: i === at ? "rgb(255 255 255 / 0.09)" : "transparent",
              color: i === at ? "rgb(255 255 255 / 0.9)" : "rgb(255 255 255 / 0.5)",
              transition: "background 220ms ease-out, color 220ms ease-out",
            }}
          >
            {t}
            <Lit on={lit && i === 1} radius={5} />
          </div>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 px-3 pt-3" style={{ background: "#262624" }}>
        <div
          className="max-w-[80%] self-end rounded-lg px-2 py-1.5 text-[9.5px] text-white/85"
          style={{ background: "#141413" }}
        >
          {tab ? "add a dark mode toggle to settings" : "why is the feed empty?"}
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="h-1.5 w-[86%] rounded-full bg-white/15" />
          <span className="h-1.5 w-[70%] rounded-full bg-white/15" />
          <span className="h-1.5 w-[78%] rounded-full bg-white/10" />
        </div>
        <div className="mt-auto mb-2.5 h-7 rounded-lg border border-white/10" style={{ background: "#30302e" }} />
      </div>
    </div>
  );
}

/** Warp: the window comes forward, but its tab can't be chosen, so whichever was showing stays. */
function WarpApp() {
  return (
    <>
      <Tabs names={["zsh", "api", "logs"]} active={0} bar="#151515" selected="#222" />
      <div className="flex flex-col gap-1.5 px-2 pt-2" style={{ height: 162 }}>
        {["~ % git pull", "~ % npm test"].map((c) => (
          <div key={c} className="rounded-md border border-white/8 bg-white/[0.03] px-2 py-1.5">
            <div className={cx(MONO, "text-white/70")}>{c}</div>
            <div className="mt-1 flex flex-col gap-1">
              <span className="h-1 w-[60%] rounded-full bg-white/12" />
              <span className="h-1 w-[45%] rounded-full bg-white/12" />
            </div>
          </div>
        ))}
        <div className="mt-auto mb-2 h-6 rounded-md border border-white/12 bg-white/[0.04]" />
      </div>
    </>
  );
}

/** Each app's window: its look, title and what a jump selects in it. */
const LOOK: Record<AppId, { title?: string; bg: string; titleBar: string; Body: (p: Props) => ReactNode }> = {
  terminal: { title: "api — claude", bg: "#1d1d20", titleBar: "#2a2a2e", Body: TerminalApp },
  iterm2: { title: "api (claude)", bg: "#000", titleBar: "#1f1f1f", Body: ITerm },
  ghostty: { title: "claude", bg: "#22232d", titleBar: "#22232d", Body: Ghostty },
  tmux: { title: "tmux", bg: "#1d1d20", titleBar: "#2a2a2e", Body: Tmux },
  vscode: { title: "theme.ts — shop", bg: "#181818", titleBar: "#181818", Body: VSCode },
  claude: { bg: "#262624", titleBar: "#1f1e1d", Body: ClaudeApp },
  warp: { bg: "#1a1a1a", titleBar: "#151515", Body: () => <WarpApp /> },
};

/** The window the session lives in, drawn in points. `front` raises it over the window you were in. */
export function Destination({
  app,
  front,
  tab,
  lit,
  left,
  top,
  width,
  height,
}: {
  app: AppId;
  front: boolean;
  tab: boolean;
  lit: boolean;
  left: number;
  top: number;
  width: number;
  height: number;
}) {
  const { title, bg, titleBar, Body } = LOOK[app];
  return (
    <Window
      title={title}
      left={left}
      top={top}
      width={width}
      height={height}
      active={front}
      bg={bg}
      titleBar={titleBar}
      style={{
        zIndex: front ? 20 : 10,
        transform: front ? "none" : "translateY(5px) scale(0.985)",
        filter: front ? "none" : "brightness(0.7)",
        transition: "transform 420ms var(--ease-out-soft), filter 320ms ease-out",
      }}
    >
      <Body tab={tab} lit={lit} />
    </Window>
  );
}

/** The window you were in before the jump: a browser on your dev server. */
export function Elsewhere({
  front,
  left,
  top,
  width,
  height,
}: {
  front: boolean;
  left: number;
  top: number;
  width: number;
  height: number;
}) {
  return (
    <Window
      title="localhost:3000"
      left={left}
      top={top}
      width={width}
      height={height}
      active={!front}
      bg="#1b1b1e"
      titleBar="#26262a"
      style={{
        zIndex: front ? 10 : 20,
        filter: front ? "brightness(0.7)" : "none",
        transition: "filter 320ms ease-out",
      }}
    >
      <div className="flex flex-col gap-2.5 px-4 pt-4">
        <span className="h-3 w-[46%] rounded-full bg-white/18" />
        <span className="h-1.5 w-[80%] rounded-full bg-white/10" />
        <span className="h-1.5 w-[72%] rounded-full bg-white/10" />
        <div className="mt-2 flex gap-2">
          <span className="h-14 flex-1 rounded-md bg-white/[0.06]" />
          <span className="h-14 flex-1 rounded-md bg-white/[0.06]" />
        </div>
        <span className="h-6 w-24 rounded-md" style={{ background: "rgb(10 132 255 / 0.55)" }} />
      </div>
    </Window>
  );
}
