import { Actions } from "../components/Buttons";
import { Container } from "../components/layout";
import { H2 } from "../components/typography";
import { Reveal } from "../components/Reveal";
import { MACOS_LINE } from "../lib/links";

export function Closing() {
  return (
    <section className="relative isolate overflow-hidden border-b border-white/6">
      <div aria-hidden="true" className="absolute inset-0 -z-10 dot-grid-fade" />
      <div
        aria-hidden="true"
        className="absolute bottom-[-16rem] left-1/2 -z-10 h-[30rem] w-[56rem] max-w-[160vw] -translate-x-1/2 rounded-full bg-brand/20 blur-[120px]"
      />
      <Container className="py-24 text-center md:py-36">
        <Reveal>
          <H2 className="mx-auto max-w-3xl text-4xl leading-[1.1] sm:text-5xl sm:leading-[1.1] xl:text-6xl xl:leading-[1.08]">
            Give Claude a home in your notch.
          </H2>
          <div className="mt-10">
            <Actions center />
          </div>
          <p className="mt-5 text-sm text-muted-foreground">{MACOS_LINE}</p>
        </Reveal>
      </Container>
    </section>
  );
}
