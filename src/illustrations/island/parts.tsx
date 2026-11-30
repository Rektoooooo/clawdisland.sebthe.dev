import { ArrowUpRight, Bell, Settings, TriangleAlert, Volume2 } from "lucide-react";
import type { ReactNode } from "react";
import { Clawd, Glyph, SleepZ } from "../../components/led";
import { COMPACT_LEFT, IDLE_HALF, PILL, RIGHT_START, ROW, type Compact } from "./metrics";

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
  usageReset: "#7a7a7e",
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

/** Claude's spark, tinted coral. */
export function Starburst({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ color: T.coral }}>
      <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => (
          <line key={i} x1="12" y1="3.2" x2="12" y2="8.6" transform={`rotate(${i * 45} 12 12)`} />
        ))}
      </g>
    </svg>
  );
}

/** The camera pill the island hugs: black, with the lens. Drawn over everything, as macOS does. */
export function CameraPill({ cx, top = PILL.top }: { cx: number; top?: number }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute rounded-full bg-black"
      style={{ left: cx - PILL.w / 2, top, width: PILL.w, height: PILL.h }}
    >
      <span
        className="absolute rounded-full"
        style={{ right: 11, top: PILL.h / 2 - 4.5, width: 9, height: 9, background: "#131317" }}
      />
    </div>
  );
}

/* ---- compact ------------------------------------------------------------------------------ */

function BellChip({ count }: { count: number }) {
  return (
    <span
      className="island-pop inline-flex shrink-0 items-center gap-1 rounded-full px-2 text-[11px] leading-none font-semibold"
      style={{ height: 18, color: T.orange, background: "rgb(255 159 10 / 0.22)" }}
    >
      <Bell size={9} strokeWidth={0} fill="currentColor" />
      {count}
    </span>
  );
}

/**
 * The compact island's contents. The origin is the shape's left edge; the camera sits `l` points in.
 * Left wing: Clawd, his glyph, a status at least as wide as "Compacting". Right wing: bell, count.
 */
export function CompactBody({
  l = COMPACT_LEFT,
  mood,
  text,
  bell,
  sessions,
}: Partial<Compact> & Pick<Compact, "mood" | "text"> & { l?: number }) {
  const b = bell ?? 0;
  const n = sessions ?? 0;
  return (
    <>
      <div className="absolute flex items-center" style={{ left: 14, top: 0, height: ROW.h }}>
        <Clawd mood={mood} pixel={2.3} />
      </div>
      <div className="absolute flex items-center" style={{ left: 38, top: 0, height: ROW.h }}>
        <Glyph mood={mood} pixel={2.2} />
      </div>
      <div
        className="absolute flex items-center text-[11.5px] leading-none font-semibold whitespace-nowrap"
        style={{ left: 55, top: 0, height: ROW.h, color: T.textPrimary }}
      >
        <span key={text} className="island-push">
          {text}
        </span>
      </div>
      <div className="absolute flex items-center gap-2" style={{ left: l + RIGHT_START, top: 0, height: ROW.h }}>
        {b > 0 && <BellChip key="bell" count={b} />}
        {n > 0 && (
          <span className="text-[11.5px] leading-none whitespace-nowrap" style={{ color: T.textSecondary }}>
            <b className="font-bold" style={{ color: T.textPrimary }}>
              {n}
            </b>{" "}
            {n === 1 ? "session" : "sessions"}
          </span>
        )}
      </div>
    </>
  );
}

/** The sleeping capsule: Clawd gray at 12pt from the left, Zs after the camera. */
export function IdleBody({ l = IDLE_HALF }: { l?: number }) {
  return (
    <>
      <div className="absolute flex items-center" style={{ left: 12, top: 0, height: ROW.h }}>
        <Clawd mood="sleeping" pixel={2} />
      </div>
      <div className="absolute flex items-center" style={{ left: l + PILL.w / 2 + 8 - 1, top: 0, height: ROW.h }}>
        <SleepZ pixel={1.8} />
      </div>
    </>
  );
}

/* ---- expanded ----------------------------------------------------------------------------- */

const MONO = "font-system-mono";

export function Header({ children, right }: { children: ReactNode; right: ReactNode }) {
  return (
    <div className="flex items-center justify-between px-[18px]" style={{ height: ROW.h }}>
      <div className="flex items-center gap-2">{children}</div>
      {right}
    </div>
  );
}

type DiffLine = { n: number | null; kind: "ctx" | "del" | "add"; text: string };
const DIFF: DiffLine[] = [
  { n: 12, kind: "ctx", text: "const verify = (token) => {" },
  { n: 13, kind: "del", text: "  jwt.verify(token);" },
  { n: 13, kind: "add", text: "  if (!token) throw new AuthError('missing');" },
  { n: 14, kind: "add", text: "  return jwt.verify(token, SECRET, { maxAge: '1h' });" },
  { n: 15, kind: "add", text: "};" },
];
const DIFF_STYLE = {
  ctx: { bg: "transparent", fg: "rgb(242 242 247 / 0.8)", sign: "" },
  del: { bg: "rgb(255 69 58 / 0.16)", fg: "#ff7b72", sign: "-" },
  add: { bg: "rgb(48 209 88 / 0.14)", fg: "#7ee787", sign: "+" },
} as const;

function ActionButton({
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

/** Permission Request: a diff and Deny / Always allow / Allow. */
export function PermissionBody({ hot, down }: { hot: boolean; down: boolean }) {
  return (
    <div>
      <Header
        right={
          <div className="flex items-center gap-1.5 text-[12px]" style={{ color: T.textSecondary }}>
            api · fix auth bug
            <ClaudeChip />
          </div>
        }
      >
        <Clawd mood="waiting" pixel={2.2} />
        <span className="text-[13px] leading-none font-semibold" style={{ color: T.textPrimary }}>
          Permission Request
        </span>
      </Header>
      <div className="flex flex-col gap-2 px-[18px] pb-[14px]">
        <div className={`flex items-center gap-2 text-[13px] leading-[16px] font-semibold ${MONO}`}>
          <TriangleAlert size={12} strokeWidth={1.8} style={{ color: T.orange }} />
          <span style={{ color: T.orange }}>Edit</span>
          <span style={{ color: T.textPrimary }}>src/auth/middleware.ts</span>
        </div>
        <div className="overflow-hidden rounded-lg py-[10px]" style={{ background: T.codeBox }}>
          {DIFF.map((l, i) => {
            const s = DIFF_STYLE[l.kind];
            return (
              <div
                key={i}
                className={`flex items-center px-3 text-[12px] whitespace-pre ${MONO}`}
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
        <div className={`text-[12px] leading-[15px] ${MONO}`} style={{ color: T.textSecondary }}>
          +3 −1
        </div>
        <div className="text-[12px] leading-[15px]" style={{ color: T.textSecondary }}>
          Always allow: <span style={{ color: T.chipText }}>all edits in this session</span>
        </div>
        <div className="flex gap-[10px] pt-0.5">
          <ActionButton label="Deny" hint="⌃N" />
          <ActionButton label="Always allow" hint="⌃A" />
          <ActionButton label="Allow" hint="⌃Y" primary cursor="allow" hot={hot} down={down} />
        </div>
      </div>
    </div>
  );
}

function Usage({ label, pct, color, reset }: { label: string; pct: string; color: string; reset: string }) {
  return (
    <span className="inline-flex gap-[0.55em]">
      <span style={{ color: T.usageLabel }}>{label}</span>
      <span style={{ color }}>{pct}</span>
      <span style={{ color: T.usageReset, fontWeight: 600 }}>{reset}</span>
    </span>
  );
}

const Code = ({ children }: { children: ReactNode }) => (
  <code className={`rounded-[3px] bg-white/[0.07] px-[3px] text-[12px] ${MONO}`}>{children}</code>
);

/** The completion card: usage header, the session row, and the reply. */
export function CompletionBody() {
  return (
    <div>
      <Header
        right={
          <div className="flex items-center gap-[10px]">
            <span className={`flex gap-[7px] text-[11px] leading-none font-bold ${MONO}`}>
              <span style={{ color: T.usageLabel }}>Fable</span>
              <span style={{ color: T.usageOK }}>0%</span>
              <span style={{ color: T.usageReset }}>2d16h</span>
            </span>
            <Volume2 size={13} strokeWidth={2} style={{ color: T.textSecondary }} />
            <Settings size={13} strokeWidth={2} style={{ color: T.textSecondary }} />
          </div>
        }
      >
        <Starburst />
        <span className={`flex items-center gap-[7px] text-[11px] leading-none font-bold ${MONO}`}>
          <Usage label="5h" pct="44%" color={T.usageOK} reset="1h28m" />
          <span className="h-3 w-px bg-white/15" />
          <Usage label="7d" pct="90%" color={T.usageHigh} reset="2d16h" />
        </span>
      </Header>
      <div className="flex items-center gap-[14px] px-5 pt-1.5">
        <div className="flex items-center gap-[5px]" style={{ width: 34 }}>
          <Clawd mood="done" pixel={2.8} />
          <Glyph mood="done" pixel={2.8} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[3px] leading-none">
          <span className="text-[13px] font-semibold" style={{ color: T.textPrimary }}>
            api · fix auth bug
          </span>
          <span className="text-[12px]" style={{ color: T.textSecondary }}>
            Fixed the auth bug and added tests.
          </span>
        </div>
        <div className="flex items-center gap-[10px]">
          <ClaudeChip />
          <span className="size-[7px] rounded-full" style={{ background: T.green }} />
          <span
            className={`inline-flex items-center gap-1 rounded-[4px] px-1.5 text-[10.5px] leading-none font-semibold ${MONO}`}
            style={{ height: 17, color: T.teal, background: "rgb(64 200 224 / 0.14)" }}
          >
            ⌃G
            <ArrowUpRight size={9} strokeWidth={2.6} />
          </span>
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
          <span className="truncate">fix the auth bug in middleware</span>
          <b className="ml-auto font-semibold">Done</b>
        </div>
        <div
          className="flex flex-col gap-1 px-[14px] py-[10px] text-[12.5px] leading-[17px]"
          style={{ color: T.rowText }}
        >
          <p>Fixed the auth bug and added tests.</p>
          <p className="flex items-baseline gap-1.5">
            <span className="w-4 text-right" style={{ color: T.textSecondary }}>
              •
            </span>
            <span>
              <b className="font-semibold" style={{ color: T.textPrimary }}>
                Expiry:
              </b>{" "}
              tokens older than an hour are now rejected with <Code>AuthError</Code> instead of passing.
            </span>
          </p>
          <p className="flex items-baseline gap-1.5">
            <span className="w-4 text-right" style={{ color: T.textSecondary }}>
              •
            </span>
            <span>
              <b className="font-semibold" style={{ color: T.textPrimary }}>
                Missing tokens:
              </b>{" "}
              fail fast with a clear error instead of crashing inside <Code>jwt.verify</Code>.
            </span>
          </p>
          <p className="mt-1.5">All 8 tests pass.</p>
        </div>
      </div>
    </div>
  );
}
