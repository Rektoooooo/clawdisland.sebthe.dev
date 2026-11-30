import type { LucideIcon } from "lucide-react";
import { Code2, Globe, HardDrive, MousePointerClick } from "lucide-react";
import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";

const POINTS: { icon: LucideIcon; text: string }[] = [
  { icon: HardDrive, text: "Runs locally: hooks talk to the island over a Unix socket on your Mac." },
  {
    icon: Globe,
    text: "The only network request is optional: your usage limits, asked directly from Anthropic with the sign-in Claude Code already keeps.",
  },
  {
    icon: MousePointerClick,
    text: "Accessibility is used only when you click a next-step choice, to press that one button.",
  },
  { icon: Code2, text: "Open source under the MIT license, so you can read every line." },
];

export function Privacy() {
  return (
    <Section id="privacy">
      <Rail pad="none">
        <div className={cx(headerPad, "pt-14 pb-10 sm:pt-16 md:pt-24 md:pb-14")}>
          <SectionHeader
            eyebrow="Privacy"
            title="Everything stays on your Mac."
            lead="No account, no analytics, no servers of ours."
          />
        </div>
        <div className="px-5 pb-14 sm:px-6 md:px-10 md:pb-24 xl:px-12">
          <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
            {POINTS.map((p, i) => (
              <li key={p.text} className="flex">
                <Reveal delay={(i % 2) * 80} threshold={0} className="flex w-full">
                  <div className="flex w-full gap-4 rounded-2xl border border-white/8 bg-surface p-5 md:p-6">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand/12 text-brand-content ring-1 ring-brand/20">
                      <p.icon className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <p className="text-[15px] leading-6 text-ink/85">{p.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Rail>
    </Section>
  );
}
