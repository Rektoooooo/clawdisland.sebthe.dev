import { Fragment, useRef } from "react";
import type { LucideIcon } from "lucide-react";
import { Gauge, HardDrive, KeyRound, MousePointerClick } from "lucide-react";
import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";
import { Stage, useScene } from "./details/kit";
import { Guard, STILL_AT } from "./privacy/Guard";

/** `?privacy=<seconds>` freezes the scene at that moment on the LED clock: screenshots. */
function frozenFromUrl(): number | null {
  if (typeof window === "undefined") return null;
  const q = new URLSearchParams(window.location.search);
  const t = Number(q.get("privacy"));
  return q.has("privacy") && Number.isFinite(t) ? t : null;
}

/** The README's Privacy, beside the scene's two requests. */
const FACTS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: HardDrive,
    title: "Runs locally",
    text: "Hooks talk to the island over a Unix socket. Its session list is a file on your Mac, and never leaves it.",
  },
  {
    icon: Gauge,
    title: "Usage limits, from Claude Code",
    text: "It asks your installed claude for /usage: no model call, nothing counted. It never reads, stores or sends your sign-in.",
  },
  {
    icon: MousePointerClick,
    title: "Accessibility, only when you act",
    text: "Only to press the next-step choice you click, or to open your session in the Claude app. Nothing else.",
  },
];

/** What StayAwake's one admin prompt installs (the README's "StayAwake and your password"). */
const CODE = "font-system-mono text-[12.5px] text-ink/85 whitespace-nowrap";
/** A path that may wrap only after its slashes, so a narrow phone never splits a name. */
const Path = ({ path }: { path: string }) => (
  <code className="font-system-mono text-[12.5px] [overflow-wrap:anywhere] text-ink/85">
    {path.split("/").map((part, i) => (
      <Fragment key={i}>
        {i > 0 && "/"}
        {i > 0 && <wbr />}
        {part}
      </Fragment>
    ))}
  </code>
);
const INSTALLS: { path: string; text: React.ReactNode }[] = [
  {
    path: "/etc/sudoers.d/clawdisland",
    text: (
      <>
        A rule for your user only, checked with <code className={CODE}>visudo</code>, that allows{" "}
        <code className={CODE}>pmset -a disablesleep 1</code> and <code className={CODE}>0</code> and the light
        helper&apos;s blink and reset. Nothing else.
      </>
    ),
  },
  {
    path: "/Library/PrivilegedHelperTools/clawdisland-led",
    text: "A tiny helper that blinks the MagSafe light, copied out of the app into a root-owned folder.",
  },
];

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
            <ul className="mt-10 grid gap-x-8 gap-y-6 border-t border-white/8 pt-8 md:grid-cols-3">
              {FACTS.map((f) => (
                <li key={f.title} className="flex gap-3">
                  <f.icon
                    className="mt-0.5 size-[18px] shrink-0 text-brand-content"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[15px] font-medium text-ink">{f.title}</p>
                    <p className="mt-1 text-[14px] leading-6 text-muted-foreground">{f.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            {/* StayAwake: the one part that needs admin rights, and exactly what it installs. */}
            <div className="mt-8 flex gap-3 border-t border-white/8 pt-8">
              <KeyRound
                className="mt-0.5 size-[18px] shrink-0 text-brand-content"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-medium text-ink">One password prompt, for StayAwake only</p>
                <p className="mt-1 max-w-3xl text-[14px] leading-6 text-muted-foreground">
                  StayAwake, the built-in keep-awake, is opt-in and the only part that needs admin rights, because only
                  root can keep a closed Mac awake. You type your password into macOS&apos;s own dialog, never into
                  Clawd Island, and it installs two things:
                </p>
                <ul className="mt-4 grid gap-3 lg:grid-cols-2">
                  {INSTALLS.map((f) => (
                    <li key={f.path} className="rounded-xl border border-white/10 bg-surface-2 px-4 py-3">
                      <Path path={f.path} />
                      <p className="mt-1 text-[13.5px] leading-[1.4rem] text-muted-foreground">{f.text}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-[14px] leading-6 text-muted-foreground">
                  Settings › StayAwake › Remove… deletes both, with one more prompt. Quitting hands sleep back.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </Rail>
    </Section>
  );
}
