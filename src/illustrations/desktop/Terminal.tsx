import { useLayoutEffect, useRef, useState } from "react";
import { PROMPT } from "../island/timeline";
import { Window } from "./Window";

const CORAL = "#d97757";
const DIM = "rgb(255 255 255 / 0.5)";

/**
 * Claude Code in Terminal, as it looks there: the welcome box, the prompt, `⏺` tool lines and the
 * permission question. `stage` advances in step with the island (see `island/timeline.ts`):
 * 0 the prompt (being typed), 1 submitted, 2 a first reply, 3 Read, 4 Update, 5 asking, 6 allowed, 7 done; the story adds
 * 8 searching, 9 a question, 10 a plan to approve.
 * Drawn in points; the caller scales it.
 */
export function Terminal({
  left,
  top,
  width,
  height,
  typed,
  stage,
}: {
  left: number;
  top: number;
  width: number;
  height: number;
  typed: number;
  stage: number;
}) {
  const submitted = stage >= 1;
  // Once the output is longer than the window the terminal scrolls, as a terminal does.
  const body = useRef<HTMLDivElement>(null);
  const [scroll, setScroll] = useState(0);
  useLayoutEffect(() => {
    const el = body.current;
    if (el) setScroll(Math.max(0, el.scrollHeight - (height - 28)));
  }, [stage, typed, height]);
  const line = (n: number, node: React.ReactNode, key: string) =>
    stage >= n ? (
      <div key={key} className="caption-in whitespace-pre-wrap">
        {node}
      </div>
    ) : null;
  return (
    <Window
      title="claude — api — 120×36"
      left={left}
      top={top}
      width={width}
      height={height}
      bg="#1d1d20"
      titleBar="#2a2a2e"
    >
      <div className="overflow-hidden" style={{ height: height - 28 }}>
        <div
          ref={body}
          className="flex flex-col gap-[5px] px-3.5 pt-2.5 pb-2.5 font-system-mono text-[11.5px] leading-[16px] text-white/90"
          style={{
            transform: `translateY(${-scroll}px)`,
            transition: "transform 450ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <div className="self-start rounded-[6px] px-3 py-1.5" style={{ boxShadow: `inset 0 0 0 1px ${CORAL}` }}>
            <div>
              <span style={{ color: CORAL }}>✻</span> Welcome to <b className="font-semibold">Claude Code!</b>
            </div>
            <div className="mt-1" style={{ color: DIM }}>
              /help for help
            </div>
            <div style={{ color: DIM }}>cwd: ~/api</div>
          </div>
          <div className="flex gap-2">
            <span style={{ color: DIM }}>{">"}</span>
            <span className="whitespace-pre">
              {PROMPT.slice(0, typed)}
              {!submitted && (
                <span className="caret ml-px inline-block h-[14px] w-[7px] translate-y-[2px] bg-white/75" />
              )}
            </span>
          </div>
          {line(2, <>⏺ I&apos;ll check how tokens are verified.</>, "a")}
          {line(
            3,
            <>
              <div>
                ⏺ <b className="font-semibold">Read</b>(src/auth/middleware.ts)
              </div>
              <div style={{ color: DIM }}>{"  ⎿  Read 48 lines"}</div>
            </>,
            "b",
          )}
          {stage === 8 &&
            line(
              8,
              <>
                <div>
                  ⏺ <b className="font-semibold">Search</b>(pattern: &quot;verify&quot;)
                </div>
                <div style={{ color: DIM }}>{"  ⎿  Found 3 files"}</div>
              </>,
              "s",
            )}
          {stage !== 8 &&
            line(
              4,
              <div>
                ⏺ <b className="font-semibold">Update</b>(src/auth/middleware.ts)
              </div>,
              "c",
            )}
          {stage === 5 &&
            line(
              5,
              <>
                <div
                  className="my-0.5 overflow-hidden rounded-[4px] py-1 text-[11.5px]"
                  style={{ background: "#151517" }}
                >
                  <div className="px-2" style={{ background: "rgb(255 69 58 / 0.18)", color: "#ff9d96" }}>
                    - {"  "}jwt.verify(token);
                  </div>
                  <div className="px-2" style={{ background: "rgb(48 209 88 / 0.15)", color: "#8ee89f" }}>
                    + {"  "}if (!token) throw new AuthError(&apos;missing&apos;);
                  </div>
                  <div className="px-2" style={{ background: "rgb(48 209 88 / 0.15)", color: "#8ee89f" }}>
                    + {"  "}return jwt.verify(token, SECRET, {"{ maxAge: '1h' }"});
                  </div>
                </div>
                <div className="mt-1 rounded-[6px] px-3 py-1.5" style={{ boxShadow: `inset 0 0 0 1px ${CORAL}` }}>
                  <div>Do you want to make this edit?</div>
                  <div style={{ color: "#8ab4ff" }}>❯ 1. Yes</div>
                  <div style={{ color: DIM }}>{"  "}2. Yes, allow all edits this session</div>
                  <div style={{ color: DIM }}>{"  "}3. No, and tell Claude what to do instead</div>
                </div>
              </>,
              "d",
            )}
          {stage === 9 &&
            line(
              9,
              <div className="mt-1 rounded-[6px] px-3 py-1.5" style={{ boxShadow: `inset 0 0 0 1px ${CORAL}` }}>
                <div>Which deployment target?</div>
                <div style={{ color: "#8ab4ff" }}>❯ 1. Production</div>
                <div style={{ color: DIM }}>{"  "}2. Staging</div>
                <div style={{ color: DIM }}>{"  "}3. Local only</div>
              </div>,
              "q",
            )}
          {stage === 10 &&
            line(
              10,
              <>
                <div>⏺ Plan ready: Fix the auth bug</div>
                <div style={{ color: DIM }}>{"  ⎿  3 steps · waiting for your approval"}</div>
              </>,
              "p",
            )}
          {(stage === 6 || stage === 7) &&
            line(
              6,
              <div style={{ color: DIM }}>
                {"  ⎿  Updated src/auth/middleware.ts with "}
                <span style={{ color: "#8ee89f" }}>3 additions</span>
                {" and "}
                <span style={{ color: "#ff9d96" }}>1 removal</span>
              </div>,
              "e",
            )}
          {stage === 7 && line(7, <>⏺ Fixed the auth bug and added tests. All 8 tests pass.</>, "f")}
        </div>
      </div>
    </Window>
  );
}
