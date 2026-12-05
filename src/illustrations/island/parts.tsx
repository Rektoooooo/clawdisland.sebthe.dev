import { Archive, TriangleAlert } from "lucide-react";
import type { ReactNode, Ref } from "react";
import { Clawd, Glyph, LedGrid, MOOD_BY_ID, SleepZ, type MoodId } from "../../components/led";
import { IDLE_HALF, PILL, RIGHT_START, ROW, STATUS_MIN, compactLeft, type Compact } from "./metrics";

/**
 * Pieces of the island, in points, in the system font like the app. Theme.swift's colours.
 */
export const T = {
  chip: "#2c2c2e",
  codeBox: "#121214",
  textPrimary: "#f2f2f7",
  textSecondary: "#8e8e93",
  chipText: "#d1d1d6",
  orange: "#ff9f0a",
  green: "#30d158",
  teal: "#40c8e0",
  allow: "#ebebf0",
  coral: "#d97757",
  claudeChipText: "#c2714f",
  claudeChipFill: "#1f120b",
  rowText: "#c0c0c0",
  usageOK: "#5fd068",
  usageHigh: "#ff5f57",
  usageLabel: "#d1d1d6",
  usageReset: "#6e6e73",
  card: "#1c1c1e",
  timeChipFill: "#222222",
  timeChipText: "#7a7a7e",
  blue: "#0a84ff",
} as const;

export function ClaudeChip() {
  return (
    <span
      className="inline-flex shrink-0 items-center rounded-[4px] px-[5.5px] text-[9.5px] leading-none font-medium"
      style={{ height: 15, color: T.claudeChipText, background: T.claudeChipFill }}
    >
      Claude
    </span>
  );
}

/** Claude's spark in the header (the app tints Claude's tray icon; this is the app's own fallback, 12 rays). */
export function Starburst({ size = 15 }: { size?: number }) {
  const outer = size / 2 - 0.8;
  const inner = outer * 0.22;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" style={{ color: T.coral }}>
      <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * 2 * Math.PI - Math.PI / 2;
          const c = size / 2;
          return (
            <line
              key={i}
              x1={c + inner * Math.cos(a)}
              y1={c + inner * Math.sin(a)}
              x2={c + outer * Math.cos(a)}
              y2={c + outer * Math.sin(a)}
            />
          );
        })}
      </g>
    </svg>
  );
}

/**
 * The camera pill the island hugs: black, with the lens. Drawn over everything, as macOS does. While a
 * live activity runs, macOS grows it (a green dot); Island.tsx drives its geometry
 * through `pillRef` and `dotRef` (`data-system-pill`: the app's captures have no macOS pill in them).
 */
export function CameraPill({
  cx,
  top = PILL.top,
  pillRef,
  dotRef,
}: {
  cx: number;
  top?: number;
  pillRef?: Ref<HTMLDivElement>;
  dotRef?: Ref<HTMLSpanElement>;
}) {
  return (
    <div
      ref={pillRef}
      aria-hidden="true"
      data-system-pill
      className="pointer-events-none absolute rounded-full bg-black"
      style={{ left: cx - PILL.w / 2, top, width: PILL.w, height: PILL.h }}
    >
      <span
        ref={dotRef}
        className="absolute rounded-full"
        style={{
          width: 6,
          height: 6,
          right: 14.5,
          top: "50%",
          marginTop: -3,
          background: T.green,
          boxShadow: "0 0 5px rgb(48 209 88 / 0.7)",
          opacity: 0,
        }}
      />
    </div>
  );
}

/* ---- compact ------------------------------------------------------------------------------ */

function BellChip({ count }: { count: number }) {
  return (
    <span
      className="island-pop inline-flex shrink-0 items-center justify-center gap-1 rounded-full text-[11px] leading-none font-semibold"
      style={{ height: 18, width: count === 1 ? 37 : 37.5, color: T.orange, background: "rgb(255 159 10 / 0.22)" }}
    >
      <svg width="9" height="10.5" viewBox="0 0 12 14" fill="currentColor" aria-hidden="true">
        <path d="M6 .4a1 1 0 0 1 1 1v.4c2 .5 3.4 2.2 3.4 4.3v2.2c0 .6.3 1.1.8 1.6.3.3.1.8-.3.8H1.1c-.4 0-.6-.5-.3-.8.5-.5.8-1 .8-1.6V6.1c0-2.100 1.400-3.800 3.400-4.300v-.4a1 1 0 0 1 1-1Z" />
        <path d="M4.2 11.6h3.6a1.800 1.800 0 0 1-3.600 0Z" />
      </svg>
      {count}
    </span>
  );
}

/**
 * The compact island's contents, as two wings that slide out of the camera (Island.tsx moves them). The
 * origin is the island box's left edge, the camera sits at `cx`. Left wing (IslandRootView's CompactLeft):
 * Clawd, his glyph and the status, 8pt apart, starting 14pt inside the shape; the status is at least as
 * wide as "Compacting". Right wing: bell capsule and "N sessions", starting 10pt past the clear zone. An
 * alert (`detail`) writes its title in the mood's colour and puts its detail in the right wing instead.
 */
export function CompactBody({
  cx,
  mood,
  text,
  bell,
  sessions,
  bootAt,
  clean: cleanStyle = false,
  detail,
  leftRef,
  rightRef,
}: Partial<Compact> &
  Pick<Compact, "mood" | "text"> & {
    cx: number;
    bootAt?: number;
    leftRef?: Ref<HTMLDivElement>;
    rightRef?: Ref<HTMLDivElement>;
  }) {
  const alert = detail !== undefined;
  const clean = cleanStyle && !alert;
  const b = alert ? 0 : (bell ?? 0);
  const n = alert ? 0 : (sessions ?? 0);
  return (
    <>
      <div
        ref={leftRef}
        className="absolute flex items-center gap-2 will-change-transform"
        style={{ left: cx - compactLeft(mood, text, clean) + 13.75, top: -1, height: ROW.h }}
      >
        <Clawd mood={mood} pixel={2.3} bootAt={bootAt} />
        {!clean && (
          <>
            <Glyph mood={mood} pixel={2.2} />
            <span
              className="overflow-visible text-[11.5px] leading-none font-semibold whitespace-nowrap"
              style={{ minWidth: STATUS_MIN, color: alert ? MOOD_BY_ID[mood].color : T.textPrimary }}
            >
              <span key={text} className="island-push">
                {text}
              </span>
            </span>
          </>
        )}
      </div>
      <div
        ref={rightRef}
        className="absolute flex items-center gap-2 will-change-transform"
        style={{ left: cx + RIGHT_START - 1, top: -1, height: ROW.h }}
      >
        {alert && (
          <span className="text-[11.5px] leading-none font-medium whitespace-nowrap" style={{ color: T.textSecondary }}>
            <span key={detail} className="island-push">
              {detail}
            </span>
          </span>
        )}
        {b > 0 && <BellChip key="bell" count={b} />}
        {n > 0 && (
          <span className="text-[11.5px] leading-none whitespace-nowrap" style={{ color: T.textSecondary }}>
            <b className="font-bold" style={{ color: T.textPrimary }}>
              {n}
            </b>
            {clean ? "" : n === 1 ? " session" : " sessions"}
          </span>
        )}
      </div>
    </>
  );
}

/**
 * The sleeping capsule: Clawd gray at 12pt from the left, Zs after the camera. Beside a grown pill (`live`)
 * both sit further out; Island.tsx slides them with `leftRef` / `rightRef`. `awake` shows the Idle mood
 * instead (Meet Clawd): Clawd glancing around, and no Zs, which belong to Sleeping.
 */
export function IdleBody({
  l = IDLE_HALF,
  bootAt,
  awake = false,
  leftRef,
  rightRef,
}: {
  l?: number;
  bootAt?: number;
  awake?: boolean;
  leftRef?: Ref<HTMLDivElement>;
  rightRef?: Ref<HTMLDivElement>;
}) {
  return (
    <>
      <div ref={leftRef} className="absolute flex items-center" style={{ left: 12, top: 0, height: ROW.h }}>
        <Clawd mood={awake ? "idle" : "sleeping"} pixel={2} bootAt={bootAt} />
      </div>
      <div
        ref={rightRef}
        className="absolute flex items-center transition-opacity duration-300"
        style={{ left: l + PILL.w / 2 + 8 - 1, top: 0, height: ROW.h, opacity: awake ? 0 : 1 }}
      >
        <SleepZ pixel={1.8} />
      </div>
    </>
  );
}

/* ---- expanded ----------------------------------------------------------------------------- */

/** SF Mono as SwiftUI sets it advances a touch wider (0.616em) than Chrome's ui-monospace (0.6em). */
export const MONO = "font-system-mono tracking-[0.016em]";
const CODE = MONO;

export function Header({ children, right, gap = 8 }: { children: ReactNode; right: ReactNode; gap?: number }) {
  return (
    <div className="flex items-center justify-between px-[18px]" style={{ height: ROW.h }}>
      <div className="flex items-center" style={{ gap }}>
        {children}
      </div>
      {right}
    </div>
  );
}

type DiffLine = { n: number | null; kind: "ctx" | "del" | "add"; text: string };
const DIFF: DiffLine[] = [
  { n: 12, kind: "ctx", text: "export const colors = (dark: boolean) => ({" },
  { n: 13, kind: "del", text: "  background: '#ffffff'," },
  { n: 13, kind: "add", text: "  background: dark ? '#141416' : '#ffffff'," },
  { n: 14, kind: "add", text: "  text: dark ? '#ececf1' : '#1d1d1f'," },
  { n: 15, kind: "ctx", text: "});" },
];
const DIFF_STYLE = {
  ctx: { bg: "transparent", fg: "rgb(242 242 247 / 0.8)", sign: "" },
  del: { bg: "rgb(255 69 58 / 0.16)", fg: "#ff7b72", sign: "-" },
  add: { bg: "rgb(48 209 88 / 0.14)", fg: "#7ee787", sign: "+" },
} as const;

export function ActionButton({
  label,
  hint,
  primary,
  hot,
  down,
  cursor,
}: {
  label: string;
  hint: string;
  primary?: boolean;
  hot?: boolean;
  down?: boolean;
  cursor?: string;
}) {
  return (
    <div
      data-cursor={cursor}
      className="flex flex-1 items-center justify-center gap-1.5 rounded-[9px] text-[13px] font-semibold"
      style={{
        height: 30,
        background: primary ? (down ? "#c9c9d0" : T.allow) : down ? "#3a3a3d" : hot ? "#38383b" : T.chip,
        color: primary ? "#000" : T.textPrimary,
        transform: down ? "scale(0.97)" : "none",
        transition: "transform 120ms ease-out, background-color 120ms ease-out",
      }}
    >
      {label}
      <span className="text-[11px] font-normal" style={{ color: primary ? "rgb(0 0 0 / 0.45)" : T.textSecondary }}>
        {hint}
      </span>
    </div>
  );
}

/** The session tag at the right of a popup's header: "shop · add dark mode" and the Claude chip. */
function SessionTag() {
  return (
    <div className="flex items-center gap-1.5 text-[12px]" style={{ color: T.textSecondary }}>
      shop · add dark mode
      <ClaudeChip />
    </div>
  );
}

/** Permission Request: a diff and Deny / Always allow / Allow. */
export function PermissionBody({ hot, down }: { hot: boolean; down: boolean }) {
  return (
    <div>
      <Header right={<SessionTag />}>
        <Clawd mood="waiting" pixel={2.2} />
        <span className="text-[13px] leading-none font-semibold" style={{ color: T.textPrimary }}>
          Permission Request
        </span>
      </Header>
      <div className="flex flex-col gap-2 px-[18px] pb-[14px]">
        <div className={`flex items-center gap-2 text-[13px] leading-[16px] font-semibold ${CODE}`}>
          <TriangleAlert strokeWidth={1.8} style={{ color: T.orange, width: 14.5, height: 12.5 }} />
          <span style={{ color: T.orange }}>Edit</span>
          <span style={{ color: T.textPrimary }}>src/theme.ts</span>
        </div>
        <div className="overflow-hidden rounded-lg py-[10px]" style={{ background: T.codeBox }}>
          {DIFF.map((l, i) => {
            const s = DIFF_STYLE[l.kind];
            return (
              <div
                key={i}
                className={`flex items-center px-3 text-[12px] whitespace-pre ${CODE}`}
                style={{ height: 18, background: s.bg }}
              >
                <span className="w-7 text-right" style={{ color: T.textSecondary }}>
                  {l.n}
                </span>
                <span className="w-[14px] text-center" style={{ color: s.fg }}>
                  {s.sign}
                </span>
                <span style={{ color: s.fg }}>{l.text}</span>
              </div>
            );
          })}
        </div>
        <div className={`text-[12px] leading-[15px] ${CODE}`} style={{ color: T.textSecondary }}>
          +2 −1
        </div>
        <div className="text-[12px] leading-[15px]" style={{ color: T.textSecondary }}>
          Always allow: <span style={{ color: T.chipText }}>all edits in this session</span>
        </div>
        <div className="flex gap-[10px] pt-0.5">
          <ActionButton label="Deny" hint="^N" />
          <ActionButton label="Always allow" hint="^A" />
          <ActionButton label="Allow" hint="^Y" primary cursor="allow" hot={hot} down={down} />
        </div>
      </div>
    </div>
  );
}

export function Usage({ label, pct, color, reset }: { label: string; pct: string; color: string; reset: string }) {
  return (
    <span className="inline-flex gap-[5px]">
      <span style={{ color: T.usageLabel }}>{label}</span>
      <span style={{ color }}>{pct}</span>
      <span style={{ color: T.usageReset, fontWeight: 500 }}>{reset}</span>
    </span>
  );
}

/** gearshape.fill, 13pt. */
export function Gear() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M10.3 1.5h3.4l.5 2.7 1.7.7 2.3-1.6 2.4 2.4-1.6 2.3.7 1.7 2.7.5v3.4l-2.7.5-.7 1.7 1.6 2.3-2.4 2.4-2.3-1.6-1.7.7-.5 2.7h-3.4l-.5-2.7-1.7-.7-2.3 1.600-2.4-2.4 1.600-2.3-.7-1.7-2.7-.5v-3.4l2.700-.5.7-1.700-1.600-2.300 2.400-2.400 2.300 1.600 1.700-.7ZM12 8.200a3.800 3.800 0 1 0 0 7.600 3.800 3.800 0 0 0 0-7.600Z"
      />
    </svg>
  );
}

/** speaker.wave.2.fill, 12pt. */
export function Speaker() {
  return (
    <svg width="14" height="12" viewBox="0 0 14 12" fill="currentColor" aria-hidden="true">
      <path d="M1 4h2.200L6.300 1.300a.5.5 0 0 1 .8.400v8.600a.5.5 0 0 1-.8.400L3.200 8H1a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
      <path
        d="M8.600 4a3 3 0 0 1 0 4M10.200 2.400a5.300 5.300 0 0 1 0 7.200"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.100"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * StayAwake's state in the open island's header (StayAwakeIndicator): its creature in the island's LED
 * style, awake in coral with a green "on" light, then a label ("Awake", "Sleeps in 4:12").
 */
export function StayAwake({ label, pixel = 1.9 }: { label: string; pixel?: number }) {
  return (
    <span className="flex items-center gap-[5px] pr-1" style={{ color: T.coral }}>
      <span className="flex items-center gap-[3px]">
        <Clawd mood="idle" pixel={pixel} color={T.coral} />
        <LedGrid
          levels={[
            [1, 1],
            [1, 1],
          ]}
          pixel={1.6}
          color={T.green}
        />
      </span>
      <span className="text-[11px] leading-none font-semibold whitespace-nowrap tabular-nums">{label}</span>
    </span>
  );
}

/** The pill-row header of the session list and the completion card: Claude's spark and usage, per-model limits, speaker, gear. */
export function UsageHeader({ stay }: { stay?: string }) {
  return (
    <Header
      right={
        <div className="flex items-center gap-1.5">
          <span className={`flex gap-[5px] pr-1.5 text-[11px] leading-none font-bold ${MONO}`}>
            <span style={{ color: T.usageLabel }}>Fable</span>
            <span style={{ color: T.usageOK }}>0%</span>
            <span style={{ color: T.usageReset, fontWeight: 500 }}>2d16h</span>
          </span>
          {stay && <StayAwake label={stay} />}
          <span className="flex size-6 items-center justify-center" style={{ color: T.textSecondary }}>
            <Speaker />
          </span>
          <span className="flex size-6 items-center justify-center" style={{ color: T.textSecondary }}>
            <Gear />
          </span>
        </div>
      }
      gap={7}
    >
      <Starburst />
      <span className={`flex items-center gap-[7px] text-[11px] leading-none font-bold ${MONO}`}>
        <Usage label="5h" pct="44%" color={T.usageOK} reset="1h28m" />
        <span className="h-3 w-px bg-white/[0.16]" />
        <Usage label="7d" pct="90%" color={T.usageHigh} reset="2d16h" />
      </span>
    </Header>
  );
}

/* ---- markdown-lite (PlanMarkdown): headings, bullet and numbered lists, **bold**, `code` ------ */

type Block =
  { t: "h"; text: string } | { t: "li"; mark: string; text: string } | { t: "p"; text: string } | { t: "gap" };

function parse(md: string): Block[] {
  const out: Block[] = [];
  for (const raw of md.split("\n")) {
    const line = raw.trim();
    if (!line) {
      if (out.length && out[out.length - 1].t !== "gap") out.push({ t: "gap" });
      continue;
    }
    const num = /^(\d+\.)\s+(.*)$/.exec(line);
    if (line.startsWith("#")) out.push({ t: "h", text: line.replace(/^#+\s*/, "") });
    else if (line.startsWith("- ") || line.startsWith("* ")) out.push({ t: "li", mark: "•", text: line.slice(2) });
    else if (num) out.push({ t: "li", mark: num[1], text: num[2] });
    else out.push({ t: "p", text: line });
  }
  return out;
}

function Inline({ text, bold }: { text: string; bold?: boolean }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("**") ? (
          <b key={i} className="font-semibold" style={{ color: T.textPrimary }}>
            {p.slice(2, -2)}
          </b>
        ) : p.startsWith("`") ? (
          <code
            key={i}
            className={`text-[12px] ${CODE}`}
            style={{ color: T.chipText, background: T.chip, lineHeight: 1 }}
          >
            {p.slice(1, -1)}
          </code>
        ) : (
          <span key={i} className={bold ? "font-semibold" : undefined}>
            {p}
          </span>
        ),
      )}
    </>
  );
}

/** Spacing 4; a heading has 2 more above; a blank line is a 4pt gap (so 12 with the spacing). Text 12.5 on 15. */
function Markdown({ md }: { md: string }) {
  return (
    <div className="flex flex-col gap-1 text-[12.5px] leading-[15px]">
      {parse(md).map((b, i) =>
        b.t === "h" ? (
          <div key={i} className="pt-0.5 font-semibold" style={{ color: T.textPrimary }}>
            <Inline text={b.text} bold />
          </div>
        ) : b.t === "li" ? (
          <div key={i} className="flex items-baseline gap-1.5" style={{ color: T.rowText }}>
            <span className="min-w-4 text-right" style={{ color: T.textSecondary }}>
              {b.mark}
            </span>
            <span>
              <Inline text={b.text} />
            </span>
          </div>
        ) : b.t === "p" ? (
          <div key={i} style={{ color: T.rowText }}>
            <Inline text={b.text} />
          </div>
        ) : (
          <div key={i} className="h-1" />
        ),
      )}
    </div>
  );
}

const REPLY = `Added dark mode, with a toggle in Settings.
- **Colors:** all 14 files now read \`theme.ts\`, so the whole shop switches at once.
- **Toggle:** Light, Dark or System, saved in \`localStorage\`.

All 12 tests pass.`;

function JumpChip() {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[4px] px-1.5 text-[10.5px] leading-none font-semibold ${MONO}`}
      style={{ height: 17, color: T.teal, background: "rgb(64 200 224 / 0.14)" }}
    >
      ^G
      <svg
        width="8"
        height="8"
        viewBox="0 0 8 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M1.200 6.800 6.800 1.200M2.200 1.200h4.600v4.600" />
      </svg>
    </span>
  );
}

/** The completion card: usage header, the session row, and the reply. */
export function CompletionBody() {
  return (
    <div>
      <UsageHeader />
      <div className="flex items-center gap-[14px] px-5 pt-1.5">
        <div className="flex items-center gap-[5px]" style={{ width: 34 }}>
          <Clawd mood="done" pixel={2.8} />
          <Glyph mood="done" pixel={2.8} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <span className="text-[13px] leading-4 font-semibold" style={{ color: T.textPrimary }}>
            shop · add dark mode
          </span>
          <span className="text-[12px] leading-[15px]" style={{ color: T.textSecondary }}>
            Added dark mode, with a toggle in Settings.
          </span>
        </div>
        <div className="flex items-center gap-[10px]">
          <ClaudeChip />
          <span className="size-[7px] rounded-full" style={{ background: T.green }} />
          <JumpChip />
        </div>
      </div>
      <div
        className="mx-3 mt-[10px] mb-3 overflow-hidden rounded-[10px]"
        style={{ background: T.codeBox, boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.07)" }}
      >
        <div
          className="flex items-center gap-1.5 px-[14px] text-[12px] leading-none"
          style={{ height: 30, background: "rgb(255 255 255 / 0.03)", color: T.textSecondary }}
        >
          <b className="font-semibold">You:</b>
          <span className="truncate">add a dark mode toggle to settings</span>
          <b className="ml-auto font-semibold">Done</b>
        </div>
        <div className="px-[14px] py-[10px]">
          <Markdown md={REPLY} />
        </div>
      </div>
    </div>
  );
}

/* ---- question, plan, switcher ------------------------------------------------------------- */

/** "Claude asks": the question and its options, one keyboard shortcut each. */
export function QuestionBody({ hover = -1 }: { hover?: number }) {
  const options = ["Settings", "Top bar", "Both"];
  return (
    <div>
      <Header right={<SessionTag />}>
        <Clawd mood="asking" pixel={2.2} />
        <span className="text-[13px] leading-none font-semibold" style={{ color: T.textPrimary }}>
          Claude asks
        </span>
      </Header>
      <div className="px-[18px] pb-[11px]">
        <div className="text-[14px] leading-[17px] font-semibold" style={{ color: T.textPrimary }}>
          Where should the toggle go?
        </div>
        <div className="mt-2 flex flex-col">
          {options.map((label, i) => (
            <div key={label} className="py-[3px]">
              <div
                className="flex items-center gap-3 rounded-[9px] px-2"
                style={{ height: 34, background: hover === i ? "rgb(255 255 255 / 0.10)" : "rgb(255 255 255 / 0.06)" }}
              >
                <span
                  className={`flex items-center justify-center rounded-md text-[11.5px] leading-none font-medium ${MONO}`}
                  style={{ width: 28, height: 22, background: "rgb(255 255 255 / 0.08)", color: T.textSecondary }}
                >
                  ^{i + 1}
                </span>
                <span className="text-[13.5px] leading-none" style={{ color: T.textPrimary }}>
                  {label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const PLAN = `# Add dark mode
## Context
Colors are hard-coded in **14** files, so nothing can switch them at once.
## Steps
1. Move every color into \`src/theme.ts\`, with a light and a dark value.
2. Add a \`ThemeToggle\` to Settings and save the choice in \`localStorage\`.
3. Follow the system setting until you pick one.
## Verification
- \`npm test\` passes (12 tests).`;

/** "Plan ready": the plan as markdown, Keep planning and Approve plan. */
export function PlanBody() {
  return (
    <div>
      <Header right={<SessionTag />}>
        <Clawd mood="planning" pixel={2.2} />
        <span className="text-[13px] leading-none font-semibold" style={{ color: T.textPrimary }}>
          Plan ready
        </span>
      </Header>
      <div className="px-[18px] pt-1 pb-[14px]">
        <div
          className="rounded-[10px] px-[14px] py-3"
          style={{ background: T.codeBox, boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.06)" }}
        >
          <Markdown md={PLAN} />
        </div>
        <div className="mt-[10px] flex gap-[10px]">
          <ActionButton label="Keep planning" hint="^N" />
          <ActionButton label="Approve plan" hint="^Y" primary />
        </div>
      </div>
    </div>
  );
}

function TimeChip({ children }: { children: ReactNode }) {
  return (
    <span
      className="inline-flex items-center rounded-[4px] px-[5.5px] text-[9.5px] leading-none font-medium tabular-nums"
      style={{ height: 15, color: T.timeChipText, background: T.timeChipFill }}
    >
      {children}
    </span>
  );
}

function KeyHint({ keys, label }: { keys: ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-[5px]">
      <span
        className={`inline-flex items-center justify-center rounded-[4px] px-[5px] text-[10.5px] leading-none font-semibold ${MONO}`}
        style={{ height: 17, color: T.chipText, background: T.chip }}
      >
        {keys}
      </span>
      <span className="text-[11px] leading-none" style={{ color: T.textSecondary }}>
        {label}
      </span>
    </span>
  );
}

const RING = "inset 0 0 0 1.5px " + T.coral;

/**
 * The ⌃G session switcher (SessionListView): the usage header, the current session as a card, two more
 * as 38pt rows, and the key hints. `at` is the highlighted one: the card or a row. The highlight is a coral
 * ring that slides between the rows (and fades in on the card), so only transform and opacity move.
 */
export function SwitcherBody({ at = 1 }: { at?: 0 | 1 | 2 }) {
  return (
    <div className="relative">
      <UsageHeader />
      <div className="flex flex-col px-3 pt-2 pb-1.5">
        {/* The current session, as a card: 12 padding, text 16 + 3 + 15 + 3 + 15. */}
        <div
          data-cursor="session"
          className="relative mb-2 rounded-xl"
          style={{ background: T.card, boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.07)" }}
        >
          <div className="flex items-center gap-[14px] px-[14px] py-3">
            <div className="flex items-center gap-[5px]" style={{ width: 34 }}>
              <Clawd mood="writing" pixel={2.8} />
              <Glyph mood="writing" pixel={2.8} />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
              <span className="text-[13px] leading-4 font-semibold" style={{ color: T.textPrimary }}>
                shop · add dark mode
              </span>
              <span className="text-[12px] leading-[15px]" style={{ color: T.textSecondary }}>
                You: add a dark mode toggle to settings
              </span>
              <span className="text-[12px] leading-[15px]" style={{ color: T.blue }}>
                Writing theme.ts
              </span>
            </div>
          </div>
          <div className="absolute top-3 right-2.5 flex items-center gap-2">
            <ClaudeChip />
            <span className="flex size-6 items-center justify-center" style={{ color: T.textSecondary }}>
              <Archive size={13} strokeWidth={1.7} />
            </span>
          </div>
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-xl"
            style={{ boxShadow: RING, opacity: at === 0 ? 1 : 0, transition: "opacity 220ms ease-out" }}
          />
        </div>
        <SwitcherRow mood="working" title="blog · rss feed" time="1h" lit={at === 1} />
        <SwitcherRow mood="done" title="ios · release notes" time="5h" lit={at === 2} />
      </div>
      {/* The highlight: one ring that slides between the two rows. */}
      <span
        aria-hidden="true"
        className="absolute rounded-[10px]"
        style={{
          left: 12,
          right: 12,
          top: 33.5 + 8 + 76 + 8,
          height: 38,
          boxShadow: RING,
          opacity: at === 0 ? 0 : 0.9,
          transform: `translateY(${at === 0 ? -8 : at === 1 ? 0 : 38}px)`,
          transition: "transform 340ms cubic-bezier(0.34, 1.3, 0.5, 1), opacity 200ms ease-out",
        }}
      />
      <div className="flex justify-center gap-[14px] pb-[10px]">
        <KeyHint keys="↑↓" label="choose" />
        <KeyHint keys="↩" label="jump" />
        <KeyHint keys="^G" label="next" />
        <KeyHint keys="esc" label="close" />
      </div>
    </div>
  );
}

export function SwitcherRow({
  mood,
  title,
  time,
  lit = false,
}: {
  mood: MoodId;
  title: string;
  time: string;
  lit?: boolean;
}) {
  return (
    <div
      className="flex items-center gap-2 rounded-[10px] px-2"
      style={{ height: 38, background: lit ? "rgb(255 255 255 / 0.08)" : "transparent" }}
    >
      <span className="flex w-[14px] justify-center">
        <Clawd mood={mood} pixel={1.6} />
      </span>
      <span className="flex-1 text-[13px] leading-none font-medium" style={{ color: T.rowText }}>
        {title}
      </span>
      <span className="flex items-center gap-1.5">
        <ClaudeChip />
        <TimeChip>{time}</TimeChip>
      </span>
    </div>
  );
}
