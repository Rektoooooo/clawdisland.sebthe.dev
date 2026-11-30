import type { ReactElement } from "react";
import { HeroStage } from "./illustrations/HeroStage";
import { Shot } from "./components/Shot";
import { Wallpaper } from "./components/Wallpaper";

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
      <div aria-hidden="true" className="absolute inset-0 -z-10 dot-grid-fade" />
      <div
        aria-hidden="true"
        className="absolute top-[-14rem] left-1/2 -z-10 h-[30rem] w-[56rem] -translate-x-1/2 rounded-full bg-brand/25 blur-[110px]"
      />
      <div className="px-[50px] pt-9 text-center">
        <h1 className="font-display text-[56px] leading-[1.05] font-[450] tracking-[-0.035em] text-ink">
          Claude Code, live in your notch.
        </h1>
        <p className="mt-3 text-[19px] text-muted-foreground">
          A Dynamic Island for Claude Code around the MacBook camera. Free and open source.
        </p>
      </div>
      <div className="mt-7 px-[50px]">
        <HeroStage />
      </div>
    </div>
  ),
  shot: () => (
    <Wallpaper id="demo" className="w-[760px] p-10">
      <Shot name="permission" alt="" />
    </Wallpaper>
  ),
};

/** Dev aid: `/?demo=<name>` renders one illustration alone, at its real size, on the page background. */
export function Demo({ name }: { name: string }) {
  const Render = DEMOS[name];
  return (
    <div className="flex min-h-screen items-start justify-start bg-background p-10">
      {Render ? <Render /> : <p>Unknown demo. Try: {Object.keys(DEMOS).join(", ")}</p>}
    </div>
  );
}
