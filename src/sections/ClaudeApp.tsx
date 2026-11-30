import { Reveal } from "../components/Reveal";
import { SectionHeader } from "../components/typography";
import { Shot } from "../components/Shot";
import { Wallpaper } from "../components/Wallpaper";

export function ClaudeApp() {
  return (
    <div className="flex flex-col px-5 py-14 sm:px-8 md:px-10 md:py-20 xl:px-12">
      <SectionHeader
        eyebrow="The Claude app, too"
        title="Next steps, answered from the island."
        lead="When a turn in the Claude desktop app ends with a question and buttons, the island shows them too. A click presses the same button in Claude."
      />
      <Reveal className="mt-10 flex-1 md:mt-12 [&>div]:h-full" delay={90}>
        <Wallpaper cool className="px-4 py-10 sm:px-8 md:py-14">
          <div className="flex h-full items-center justify-center">
            <Shot
              name="nextstep"
              alt="The island showing the buttons from a Claude app turn, with a choice to click"
              className="h-auto w-full max-w-[680px] drop-shadow-[0_16px_32px_rgba(0,0,0,0.5)]"
            />
          </div>
        </Wallpaper>
      </Reveal>
    </div>
  );
}
