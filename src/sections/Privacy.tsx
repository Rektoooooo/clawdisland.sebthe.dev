import type { LucideIcon } from "lucide-react";
import { Code2, Globe, HardDrive, MousePointerClick } from "lucide-react";
import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";
import { Diagram } from "./privacy/Diagram";

const FACTS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: HardDrive, title: "Runs locally", text: "Hooks talk to the island over a Unix socket on your Mac." },
  {
    icon: Globe,
    title: "One optional request",
    text: "Your usage limits, asked directly from Anthropic with the sign-in Claude Code already keeps.",
  },
  {
    icon: MousePointerClick,
    title: "Accessibility, once per click",
    text: "Used only when you click a next-step choice, to press that one button.",
  },
  { icon: Code2, title: "MIT licensed", text: "Open source, so you can read every line." },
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
          <Reveal>
            <Diagram />
            <ul className="mt-10 grid gap-x-8 gap-y-6 border-t border-white/8 pt-8 sm:grid-cols-2 lg:grid-cols-4">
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
          </Reveal>
        </div>
      </Rail>
    </Section>
  );
}
