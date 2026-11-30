import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { Kbd, SectionHeader, Sym } from "../components/typography";

type Row = { keys: string[]; label: string };

const ROWS: Row[] = [
  { keys: ["⌃", "G"], label: "Switch sessions" },
  { keys: ["⌃", "Y"], label: "Allow / approve plan" },
  { keys: ["⌃", "N"], label: "Deny / keep planning" },
  { keys: ["⌃", "A"], label: "Always allow" },
  { keys: ["⌃", "1", "–", "⌃", "9"], label: "Pick an option" },
  { keys: ["⌃", "↩"], label: "Submit answers" },
  { keys: ["Esc"], label: "Close the island" },
  { keys: ["⌘", ","], label: "Settings" },
];

function Keys({ keys }: { keys: string[] }) {
  return (
    <span className="flex items-center gap-1.5">
      {keys.map((k, i) =>
        k === "–" ? (
          <span key={i} aria-hidden="true" className="px-0.5 text-muted-foreground">
            –
          </span>
        ) : (
          <Kbd key={i} className="h-8 min-w-8 rounded-lg px-2 text-[13px]">
            {k}
          </Kbd>
        ),
      )}
    </span>
  );
}

export function Shortcuts() {
  return (
    <Section id="shortcuts">
      <Rail pad="none">
        <div className={cx(headerPad, "pt-14 pb-10 sm:pt-16 md:pt-24 md:pb-14")}>
          <SectionHeader
            eyebrow="Shortcuts"
            title="Keyboard first."
            lead="⌃G works from any app. The rest work while the island is open under your pointer; it never steals focus."
          />
        </div>
        <div className={cx(headerPad, "pb-14 md:pb-24")}>
          <Reveal>
            <ul className="grid gap-x-16 md:grid-cols-2">
              {ROWS.map((r) => (
                <li
                  key={r.label}
                  className="flex min-h-16 items-center justify-between gap-4 border-b border-white/6 py-3"
                >
                  <span className="text-[15px] text-ink/90 md:text-base">{r.label}</span>
                  <Keys keys={r.keys} />
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-muted-foreground">
              Prefer <Sym className="text-ink/80">⌘</Sym>? Switch the modifier in Settings › Shortcuts.
            </p>
          </Reveal>
        </div>
      </Rail>
    </Section>
  );
}
