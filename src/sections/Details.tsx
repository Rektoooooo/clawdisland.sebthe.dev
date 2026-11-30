import type { LucideIcon } from "lucide-react";
import { Archive, BellOff, Camera, Coffee, Droplets, Feather, Gauge, Volume2 } from "lucide-react";
import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";
import { SoundButtons } from "../components/SoundButtons";

type Detail = { icon: LucideIcon; title: string; text: string; slot?: string };

const DETAILS: Detail[] = [
  {
    icon: BellOff,
    title: "Quiet scenes",
    text: "No pop-ups or sounds during Focus, a locked screen or a screen share. What waits pops out after.",
  },
  {
    icon: Camera,
    title: "Follows the camera pill",
    text: "As slim as your MacBook's camera, growing with it when macOS shows a call or a recording.",
  },
  {
    icon: Volume2,
    title: "8-bit sounds",
    text: "Chip-tune cues synthesized in code, picked per event. Or Claude's own, or any macOS sound.",
    slot: "sounds",
  },
  {
    icon: Coffee,
    title: "StayAwake",
    text: "Pairs with StayAwake to keep your Mac awake with the lid closed while Claude works.",
  },
  {
    icon: Droplets,
    title: "Liquid Glass",
    text: "On macOS 26 the open island can be dark frosted glass instead of black.",
  },
  {
    icon: Gauge,
    title: "Usage limits",
    text: "Your 5-hour and weekly limits in the island and, if you like, the menu bar.",
  },
  {
    icon: Archive,
    title: "Tidy by itself",
    text: "Finished sessions step aside after a while and come back the moment they do something.",
  },
  {
    icon: Feather,
    title: "Never in the way",
    text: "If the island isn't running, Claude Code just asks in the terminal as usual.",
  },
];

export function Details() {
  return (
    <Section>
      <Rail pad="none">
        <div className={cx(headerPad, "pt-14 pb-10 sm:pt-16 md:pt-24 md:pb-14")}>
          <SectionHeader eyebrow="Details" title="Small things, done properly." />
        </div>
        <div className="px-5 pb-14 sm:px-6 md:px-10 md:pb-24 xl:px-12">
          <ul className="grid gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-4">
            {DETAILS.map((d, i) => (
              <li key={d.title} className="flex">
                <Reveal delay={(i % 4) * 70} threshold={0} className="flex w-full">
                  <div className="flex w-full flex-col rounded-2xl border border-white/8 bg-surface p-5 transition-colors duration-200 hover:bg-surface-2 md:p-6">
                    <span className="mb-5 flex size-9 items-center justify-center rounded-[10px] bg-brand/12 text-brand-content ring-1 ring-brand/20">
                      <d.icon className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-base font-medium text-ink">{d.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{d.text}</p>
                    {d.slot === "sounds" && (
                      <div className="mt-auto pt-4">
                        <SoundButtons />
                      </div>
                    )}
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
