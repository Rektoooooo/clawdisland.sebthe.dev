import { useState } from "react";
import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { Kbd, SectionHeader, Sym } from "../components/typography";
import { ShortcutsDemo, type RowId } from "./shortcuts/ShortcutsDemo";

type Row = { id: RowId; keys: string[]; label: string };

const GROUPS: { label: string; rows: Row[] }[] = [
  { label: "Anywhere", rows: [{ id: "switch", keys: ["⌃", "G"], label: "Switch sessions" }] },
  {
    label: "While the island is open",
    rows: [
      { id: "allow", keys: ["⌃", "Y"], label: "Allow / approve plan" },
      { id: "deny", keys: ["⌃", "N"], label: "Deny / keep planning" },
      { id: "always", keys: ["⌃", "A"], label: "Always allow" },
      { id: "pick", keys: ["⌃", "1", "–", "⌃", "9"], label: "Pick an option" },
      { id: "submit", keys: ["⌃", "↩"], label: "Submit answers" },
      { id: "close", keys: ["Esc"], label: "Close the island" },
      { id: "settings", keys: ["⌘", ","], label: "Settings" },
    ],
  },
];

function Keys({ keys, lit }: { keys: string[]; lit: boolean }) {
  return (
    <span className="flex items-center gap-1.5">
      {keys.map((k, i) =>
        k === "–" ? (
          <span key={i} aria-hidden="true" className="px-0.5 text-muted-foreground">
            –
          </span>
        ) : (
          <Kbd
            key={i}
            className={cx(
              "h-7 min-w-7 rounded-lg px-2 text-[12.5px] transition-[border-color,background-color,color,box-shadow] duration-200",
              lit && "border-brand/60 bg-brand/15 text-ink shadow-[0_0_14px_-2px_rgb(217_119_87/0.45)]",
            )}
          >
            {k}
          </Kbd>
        ),
      )}
    </span>
  );
}

export function Shortcuts() {
  const [lit, setLit] = useState<RowId | null>(null);
  return (
    <Section id="shortcuts">
      <Rail pad="none">
        <div className={cx(headerPad, "pt-14 pb-10 sm:pt-16 md:pt-24 md:pb-14")}>
          <SectionHeader
            eyebrow="Shortcuts"
            title="Keyboard first."
            lead="⌃G works from any app; the rest work while the island is open. It never steals focus. Press them below."
          />
        </div>
        <div className={cx(headerPad, "pb-14 md:pb-24")}>
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
              <ShortcutsDemo onRow={setLit} />
              <div>
                {GROUPS.map((g) => (
                  <div key={g.label} className="mb-6 last:mb-0">
                    <p className="mb-1 text-[11.5px] font-medium tracking-wide text-muted-foreground uppercase">
                      {g.label}
                    </p>
                    <ul>
                      {g.rows.map((r) => (
                        <li
                          key={r.id}
                          className={cx(
                            "-mx-3 flex min-h-12 items-center justify-between gap-4 rounded-lg border-b border-white/6 px-3 py-2 transition-colors duration-200",
                            lit === r.id && "bg-white/[0.045]",
                          )}
                        >
                          <span
                            className={cx(
                              "text-[15px] transition-colors duration-200",
                              lit === r.id ? "text-ink" : "text-ink/80",
                            )}
                          >
                            {r.label}
                          </span>
                          <Keys keys={r.keys} lit={lit === r.id} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <p className="mt-5 text-sm text-muted-foreground">
                  Prefer <Sym className="text-ink/80">⌘</Sym>? Switch the modifier in Settings › Shortcuts.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </Rail>
    </Section>
  );
}
