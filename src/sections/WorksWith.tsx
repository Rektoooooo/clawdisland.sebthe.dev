import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader, Sym } from "../components/typography";

/**
 * Where a click on a session (or ⌃G ↩) lands, per terminal: the README's "Works with" table. Only what
 * was tested on real installs reads as supported; Warp lands on the app, and the rest are untested.
 */
const ROWS: { where: string; also?: string; lands: string; reach: "exact" | "app" | "untested" }[] = [
  { where: "Terminal", lands: "its exact tab", reach: "exact" },
  { where: "iTerm2", lands: "its exact tab or split", reach: "exact" },
  { where: "Ghostty 1.3 or later", lands: "its exact tab or split", reach: "exact" },
  {
    where: "tmux, inside any of those",
    lands: "its tmux window and pane, then the tab showing that\u00a0tmux",
    reach: "exact",
  },
  { where: "The Claude desktop app", lands: "the session itself (with Accessibility on)", reach: "exact" },
  { where: "Warp", lands: "Warp comes forward (Warp can't be told which\u00a0tab)", reach: "app" },
  {
    where: "Other terminals and editors",
    also: "VS Code, Cursor, Zed, JetBrains IDEs, kitty, WezTerm, Alacritty…",
    lands: "expected to bring that app forward",
    reach: "untested",
  },
];

const label = "text-[11.5px] font-medium tracking-wide text-muted-foreground uppercase";

export function WorksWith() {
  return (
    <Section id="works-with">
      <Rail pad="none">
        <div
          className={cx(
            headerPad,
            "grid gap-10 py-14 sm:py-16 md:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-14",
          )}
        >
          <SectionHeader
            eyebrow="Works with"
            title="Wherever Claude Code runs."
            lead={
              <>
                Status, moods, permissions, questions and plans come from Claude Code&apos;s hooks, so they work in
                any terminal. What differs is where a click on a session (or <Sym>⌃</Sym>G) takes you.
              </>
            }
          />
          <Reveal>
            <table className="w-full border-collapse text-left">
              <thead className="sr-only sm:not-sr-only">
                <tr className="border-b border-white/8">
                  <th scope="col" className={cx(label, "w-[42%] pr-6 pb-2 font-medium")}>
                    Where Claude Code runs
                  </th>
                  <th scope="col" className={cx(label, "pb-2 font-medium")}>
                    A click on the session
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr
                    key={r.where}
                    className="flex flex-col gap-1 border-b border-white/6 py-3 sm:table-row sm:py-0"
                  >
                    <th
                      scope="row"
                      className={cx(
                        "text-[15px] leading-6 font-normal sm:py-3 sm:pr-6 sm:align-top",
                        r.reach === "untested" ? "text-ink/60" : "text-ink",
                      )}
                    >
                      {r.where}
                      {r.also && (
                        <span className="block text-[13px] leading-5 text-muted-foreground">{r.also}</span>
                      )}
                    </th>
                    <td
                      className={cx(
                        "text-[14.5px] leading-6 sm:py-3 sm:align-top",
                        r.reach === "exact" ? "text-ink/80" : "text-muted-foreground",
                      )}
                    >
                      {r.reach === "untested" ? (
                        // Wraps as a unit on a phone, so the tag never starts a line indented.
                        <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1.5">
                          {r.lands}
                          <span className="inline-flex h-5 items-center rounded-md border border-white/12 px-1.5 text-[11.5px] leading-none whitespace-nowrap text-ink/70">
                            not tested yet
                          </span>
                        </span>
                      ) : (
                        r.lands
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-5 text-sm text-muted-foreground">
              The first jump into Terminal, iTerm2 or Ghostty asks macOS for permission to control that app.
            </p>
          </Reveal>
        </div>
      </Rail>
    </Section>
  );
}
