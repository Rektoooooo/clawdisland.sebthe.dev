import { useRef } from "react";
import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";
import { Stage, useScene } from "./details/kit";
import { Guard, STILL_AT } from "./privacy/Guard";
import { Proofs } from "./privacy/Proofs";
import { StayAwakeCard } from "./privacy/StayAwakeCard";

/** `?privacy=<seconds>` freezes the scene at that moment on the LED clock: screenshots. */
function frozenFromUrl(): number | null {
  if (typeof window === "undefined") return null;
  const q = new URLSearchParams(window.location.search);
  const t = Number(q.get("privacy"));
  return q.has("privacy") && Number.isFinite(t) ? t : null;
}

export function Privacy() {
  const frozen = useRef(frozenFromUrl()).current;
  const { ref, reduced, width } = useScene();
  const still = frozen ?? (reduced ? STILL_AT : null);
  return (
    <Section id="privacy">
      <Rail pad="none">
        <div className={cx(headerPad, "pt-14 pb-10 sm:pt-16 md:pt-24 md:pb-14")}>
          <SectionHeader
            eyebrow="Privacy"
            title="Your sessions stay on your Mac."
            lead="No account and no analytics. Only two small requests ever leave, and neither carries your sessions."
          />
        </div>
        <div className="px-5 pb-14 sm:px-6 md:px-10 md:pb-24 xl:px-12">
          <Reveal>
            <div className="rounded-2xl border border-white/8 bg-surface p-2.5">
              <Stage tint="green" stageRef={ref} decorative={false} style={{ height: "auto" }}>
                {width > 0 && <Guard width={width} still={still} />}
              </Stage>
            </div>
            {/* The README's Privacy, each fact with a small scene that shows it, then StayAwake's prompt. */}
            <div className="mt-3 lg:mt-4">
              <Proofs />
            </div>
            <div className="mt-3 lg:mt-4">
              <StayAwakeCard />
            </div>
          </Reveal>
        </div>
      </Rail>
    </Section>
  );
}
