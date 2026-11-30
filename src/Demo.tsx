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
