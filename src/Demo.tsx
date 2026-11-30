import type { ReactElement } from "react";
import { Compare } from "./Compare";
import { HeroStage } from "./illustrations/HeroStage";

/** Add an entry per illustration so it can be looked at alone, at its real size. */
const DEMOS: Record<string, () => ReactElement> = {
  hero: () => (
    <div id="demo" className="w-[1100px]">
      <HeroStage />
    </div>
  ),
  // The link-preview card (see scripts/og-image.mjs): 1200×630, the hero stage bleeding off the bottom.
  og: () => (
    <div id="demo" className="relative isolate h-[630px] w-[1200px] shrink-0 overflow-hidden bg-background">
      <div className="px-[50px] pt-9 text-center">
        <h1 className="font-display text-[56px] leading-[1.05] font-[450] tracking-[-0.04em] text-ink">
          Claude Code, live in your notch.
        </h1>
        <p className="mt-3 text-[19px] text-muted-foreground">
          A Dynamic Island for your Claude Code sessions. Free and open source.
        </p>
      </div>
      <div className="mt-7 px-[50px]">
        <HeroStage />
      </div>
    </div>
  ),
};

/** Dev aid: `/?demo=<name>` renders one illustration alone, at its real size, on the page background. */
export function Demo({ name }: { name: string }) {
  if (name === "compare")
    return (
      <div className="min-h-screen bg-background p-0">
        <Compare name={new URLSearchParams(location.search).get("state") ?? "permission"} />
      </div>
    );
  const Render = DEMOS[name];
  return (
    <div className="flex min-h-screen items-start justify-start bg-background p-10">
      {Render ? <Render /> : <p>Unknown demo. Try: {Object.keys(DEMOS).join(", ")}</p>}
    </div>
  );
}
