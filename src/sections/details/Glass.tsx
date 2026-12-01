import { useTimeline, type Timeline } from "../../lib/useTimeline";
import { SwitcherRow } from "../../illustrations/island/parts";
import { Panel, PanelHeader } from "./Panel";
import { Segmented, Stage, Tile, fit, useScene } from "./kit";

type S = { glass: boolean };
const TIMELINE: Timeline<S> = [
  [0, { glass: false }],
  [2800, { glass: true }],
];

/** Illustrative: macOS 26's Liquid Glass can't be rendered offscreen, so this is frosted CSS over a wallpaper. */
export function Glass() {
  const { ref, on, reduced, width } = useScene();
  const s = useTimeline<S>({
    timeline: TIMELINE,
    initial: { glass: false },
    loopFrom: 0,
    loopMs: 5600,
    visible: on,
    frozen: reduced ? 3000 : null,
  });
  const scale = fit(width, 270, 1, 0.8);
  return (
    <Tile
      title="Liquid Glass"
      text="On macOS 26 the open island can be dark frosted glass instead of black. The pill stays black."
      stage={
        <Stage tint="purple" stageRef={ref}>
          {/* The wallpaper the glass lets through. */}
          <div className="absolute inset-0 overflow-hidden" style={{ background: "#12122e" }}>
            <div className="details-drift-a absolute -top-8 -left-10 h-48 w-56 rounded-full bg-[#ff7a59] opacity-80 blur-3xl" />
            <div className="details-drift-b absolute top-12 -right-12 h-56 w-60 rounded-full bg-[#2d7bff] opacity-80 blur-3xl" />
            <div className="details-drift-a absolute -bottom-16 left-1/4 h-44 w-52 rounded-full bg-[#a24cff] opacity-70 blur-3xl" />
          </div>
          <Panel scale={scale} width={262} top={20} bg="transparent">
            <div className="relative overflow-hidden rounded-[20px]">
              <div
                className="absolute inset-0 bg-black transition-opacity duration-700"
                style={{ opacity: s.glass ? 0 : 1 }}
              />
              {/* Rounded itself: a backdrop-filter isn't clipped by its parent's rounded overflow. */}
              <div
                className="absolute inset-0 rounded-[inherit] transition-opacity duration-700"
                style={{
                  opacity: s.glass ? 1 : 0,
                  backdropFilter: "blur(20px) saturate(1.7)",
                  WebkitBackdropFilter: "blur(20px) saturate(1.7)",
                  background: "linear-gradient(180deg, rgb(0 0 0 / 0.55), rgb(8 8 14 / 0.38))",
                  boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.16), inset 0 1px 0 rgb(255 255 255 / 0.22)",
                }}
              />
              {/* The row behind the camera stays black and fades into the glass. */}
              <div
                className="absolute inset-x-0 top-0 h-[50px] bg-gradient-to-b from-black from-65% to-transparent transition-opacity duration-700"
                style={{ opacity: s.glass ? 1 : 0 }}
              />
              <div className="relative">
                <PanelHeader right={null} />
                <div className="px-3 pb-3">
                  <SwitcherRow mood="writing" title="shop · add dark mode" time="27m" />
                  <SwitcherRow mood="done" title="blog · rss feed" time="1h" />
                </div>
              </div>
            </div>
          </Panel>
          <div className="absolute inset-x-0 bottom-3 flex justify-center">
            <Segmented options={["Black", "Liquid Glass"]} index={s.glass ? 1 : 0} />
          </div>
        </Stage>
      }
    />
  );
}
