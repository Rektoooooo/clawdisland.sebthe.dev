import { Window } from "./Window";

const KW = "#c792ea";
const FN = "#82aaff";
const STR = "#c3e88d";
const DIM = "rgb(255 255 255 / 0.32)";

function L({ n, children, mark }: { n: number; children?: React.ReactNode; mark?: "add" | "del" }) {
  return (
    <div
      className="flex px-3"
      style={{
        background: mark === "add" ? "rgb(48 209 88 / 0.12)" : mark === "del" ? "rgb(255 69 58 / 0.14)" : undefined,
      }}
    >
      <span className="w-7 shrink-0 pr-3 text-right" style={{ color: DIM }}>
        {n}
      </span>
      <span className="whitespace-pre">{children}</span>
    </div>
  );
}

/**
 * A generic code editor behind the terminal: a file tab, a gutter and a few syntax-coloured lines. The
 * lines Claude edits change once the permission is allowed (`edited`). Drawn in points.
 */
export function Editor({
  left,
  top,
  width,
  height,
  edited,
}: {
  left: number;
  top: number;
  width: number;
  height: number;
  edited: boolean;
}) {
  return (
    <Window left={left} top={top} width={width} height={height} active={false} bg="#171719" titleBar="#222226">
      <div className="flex h-[26px] items-end border-b border-black/50 bg-[#1b1b1e] pl-2 font-system text-[11.5px] text-white/45">
        <span className="rounded-t-[5px] bg-[#171719] px-3 py-[5px] text-white/80">middleware.ts</span>
        <span className="px-3 py-[5px]">auth.test.ts</span>
      </div>
      <div className="py-2.5 font-system-mono text-[11.5px] leading-[17px] text-white/80">
        <L n={9}>
          <span style={{ color: KW }}>import</span> {"{ jwt, SECRET }"} <span style={{ color: KW }}>from</span>{" "}
          <span style={{ color: STR }}>&apos;./jwt&apos;</span>;
        </L>
        <L n={10} />
        <L n={11}>
          <span style={{ color: KW }}>export const</span> <span style={{ color: FN }}>verify</span> = (token) =&gt;{" "}
          {"{"}
        </L>
        <div className="relative">
          <div style={{ opacity: edited ? 0 : 1, transition: "opacity 400ms ease-out" }}>
            <L n={12}>
              {"    "}jwt.<span style={{ color: FN }}>verify</span>(token);
            </L>
            <L n={13}>{"}"};</L>
            <L n={14} />
            <L n={15}>
              <span style={{ color: DIM }}>{"// TODO: expiry"}</span>
            </L>
          </div>
          <div
            className="absolute inset-x-0 top-0"
            style={{ opacity: edited ? 1 : 0, transition: "opacity 400ms ease-out" }}
          >
            <L n={12} mark="add">
              {"  "}
              <span style={{ color: KW }}>if</span> (!token) <span style={{ color: KW }}>throw new</span> AuthError(
              <span style={{ color: STR }}>&apos;missing&apos;</span>);
            </L>
            <L n={13} mark="add">
              {"  "}
              <span style={{ color: KW }}>return</span> jwt.<span style={{ color: FN }}>verify</span>(token, SECRET,{" "}
              {"{ maxAge: "}
              <span style={{ color: STR }}>&apos;1h&apos;</span>
              {" }"});
            </L>
            <L n={14}>{"}"};</L>
            <L n={15} />
          </div>
        </div>
        <L n={16} />
        <L n={17}>
          <span style={{ color: KW }}>export const</span> <span style={{ color: FN }}>decode</span> = (t) =&gt; jwt.
          <span style={{ color: FN }}>decode</span>(t);
        </L>
      </div>
    </Window>
  );
}
