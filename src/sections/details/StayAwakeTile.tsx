import { useTimeline, type Timeline } from "../../lib/useTimeline";
import { StayAwake, SwitcherRow } from "../../illustrations/island/parts";
import { Panel, PanelHeader } from "./Panel";
import { Stage, Tile, fit, useScene } from "./kit";

type S = { label: string };

/** "Awake", then the grace period after the work ends, ticking down (AwakeEngine's `Sleeps in 4:12`). */
const TIMELINE: Timeline<S> = [
  [0, { label: "Awake" }],
  ...Array.from({ length: 7 }, (_, i): [number, Partial<S>] => [
    2600 + i * 1000,
    { label: `Sleeps in 4:${String(12 - i).padStart(2, "0")}` },
  ]),
];

export function StayAwakeTile() {
  const { ref, on, reduced, width } = useScene();
  const s = useTimeline<S>({
    timeline: TIMELINE,
    initial: { label: "Awake" },
    loopFrom: 0,
    loopMs: 10600,
    visible: on,
    frozen: reduced ? 2600 : null,
  });
  const scale = fit(width, 290, 1, 0.8);
  return (
    <Tile
      title="Built-in keep-awake"
      text="StayAwake, part of the island. Opt in and it keeps your Mac awake, lid closed too, while Claude works."
      stage={
        <Stage tint="green" stageRef={ref}>
          <Panel scale={scale} width={290} top={24}>
            <PanelHeader right={<StayAwake label={s.label} />} />
            <div className="px-3 pb-3">
              <SwitcherRow mood="writing" title="api · fix auth bug" time="27m" />
              <SwitcherRow mood="working" title="backend server" time="1h" />
              <SwitcherRow mood="done" title="db · optimize queries" time="5h" />
            </div>
          </Panel>
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#08080b] to-transparent"
          />
        </Stage>
      }
    />
  );
}
