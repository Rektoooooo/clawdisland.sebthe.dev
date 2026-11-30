import type { StageGeometry } from "../MacBook";
import { Terminal } from "./Terminal";
import { Editor } from "./Editor";

/**
 * The desktop under the menu bar: Claude Code in Terminal, an editor behind it. Drawn in points and
 * scaled like the island, so everything keeps its real proportions. `dim` veils it a little.
 */
export function Desktop({
  g,
  typed,
  term,
  dim = 1,
  crossfade = false,
}: {
  g: StageGeometry;
  typed: number;
  term: number;
  dim?: number;
  /** Replaces the terminal's content with a quick crossfade when `term` changes (the story). */
  crossfade?: boolean;
}) {
  const pw = g.w / g.S;
  const wide = pw >= 640;
  const span = 850;
  const x0 = pw >= span + 40 ? (pw - span) / 2 : 24;
  const edited = term === 6 || term === 7;
  return (
    <div
      aria-hidden="true"
      className="absolute top-0 left-0 origin-top-left"
      style={{ width: pw, height: g.h / g.S, transform: `scale(${g.S})`, opacity: dim }}
    >
      {wide && <Editor left={x0 + 410} top={52} width={440} height={300} edited={edited} />}
      <div key={crossfade ? term : "t"} className={crossfade ? "caption-in" : undefined}>
        <Terminal left={wide ? x0 : 10} top={74} width={wide ? 520 : pw - 20} height={300} typed={typed} stage={term} />
      </div>
    </div>
  );
}
