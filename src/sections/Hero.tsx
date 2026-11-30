import { HeroNav } from "../components/Nav";
import { Actions } from "../components/Buttons";
import { Container } from "../components/layout";
import { ChevronRight } from "../components/typography";
import { GITHUB, MACOS_LINE } from "../lib/links";
import { HeroBackdrop } from "../illustrations/HeroBackdrop";
import { HeroStage } from "../illustrations/HeroStage";

export function Hero() {
  return (
    <div id="top" className="relative isolate overflow-hidden border-b border-white/6">
      <HeroBackdrop />
      <HeroNav />
      <Container>
        <header className="flex flex-col items-center pt-10 pb-9 text-center max-sm:items-start max-sm:text-left md:pt-14 md:pb-11 xl:pt-16">
          <a
            href={GITHUB}
            target="_blank"
            rel="noreferrer"
            style={{ animationDelay: "80ms" }}
            className="mb-7 inline-flex min-h-7 animate-fade-up items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-3 font-display text-xs font-[550] tracking-[0.01em] text-ink/75 transition-colors hover:bg-white/[0.07]"
          >
            Free and open source · for Claude Code
            <ChevronRight className="size-3" />
          </a>
          <h1
            style={{ animationDelay: "160ms" }}
            className="max-w-5xl animate-fade-up font-display text-[2.9rem] leading-[1.02] font-[450] tracking-[-0.045em] text-ink sm:text-6xl md:text-7xl lg:text-[4.5rem] xl:text-[5rem]"
          >
            A Dynamic Island for Claude Code.
          </h1>
          <p
            style={{ animationDelay: "240ms" }}
            className="mt-5 max-w-2xl animate-fade-up text-base text-muted-foreground md:mt-6 md:text-xl md:leading-8"
          >
            It sits around your MacBook's camera. Watch your sessions work, answer what they ask, and get back to them
            in one move. Built-in <span className="whitespace-nowrap">keep-awake</span> lets a long task finish with the
            lid closed.
          </p>
          <div style={{ animationDelay: "320ms" }} className="mt-7 w-full animate-fade-up">
            <Actions center />
          </div>
          <p style={{ animationDelay: "400ms" }} className="mt-5 animate-fade-up text-sm text-muted-foreground">
            {MACOS_LINE}
          </p>
        </header>
        <div className="pb-14 md:pb-24">
          <HeroStage />
        </div>
      </Container>
    </div>
  );
}
