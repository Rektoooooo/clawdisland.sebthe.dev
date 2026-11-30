import { Reveal } from "../components/Reveal";
import { SectionHeader } from "../components/typography";
import { Shot } from "../components/Shot";
import { Wallpaper } from "../components/Wallpaper";
import { useOnScreen, usePrefersReducedMotion } from "../lib/motion";
import { cx } from "../components/layout";

/** A big dark keycap that presses down and springs back while the section is on screen. */
function KeyCap({
  children,
  label,
  late,
  running,
}: {
  children: string;
  label: string;
  late?: boolean;
  running: boolean;
}) {
  return (
    <kbd
      aria-label={label}
      style={{ animationPlayState: running ? "running" : "paused" }}
      className={cx(
        "flex size-16 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-b from-[#202026] to-[#15151a] font-mono text-2xl font-medium text-ink shadow-[0_6px_0_#0a0a0d,0_10px_18px_-4px_rgba(0,0,0,0.6)] sm:size-[72px] sm:text-3xl",
        late ? "animate-keypress-late" : "animate-keypress",
        children === "⌃" && "font-system",
      )}
    >
      {children}
    </kbd>
  );
}

export function Jump() {
  const [ref, on] = useOnScreen<HTMLDivElement>("0px");
  const reduced = usePrefersReducedMotion();
  return (
    <div className="flex flex-col px-5 py-14 sm:px-8 md:px-10 md:py-20 xl:px-12">
      <SectionHeader
        eyebrow="Jump back"
        title="Back to the session in one move."
        lead="Click a session, or a request's content, and you land on its Terminal tab or the exact session in the Claude app. From anywhere, ⌃G opens the switcher."
      />
      <Reveal className="mt-10 flex-1 md:mt-12 [&>div]:h-full">
        <Wallpaper className="px-4 pt-8 pb-8 sm:px-8 sm:pt-10">
          <div ref={ref} className="flex h-full flex-col items-center justify-center gap-9">
            <Shot
              name="switcher"
              alt="The session switcher listing running sessions, opened with Control G"
              className="h-auto w-full max-w-[680px] drop-shadow-[0_16px_32px_rgba(0,0,0,0.5)]"
            />
            <div className="flex items-center gap-3 pb-2">
              <KeyCap label="Control" running={on && !reduced}>
                ⌃
              </KeyCap>
              <span aria-hidden="true" className="font-mono text-lg text-white/40">
                +
              </span>
              <KeyCap label="G" late running={on && !reduced}>
                G
              </KeyCap>
            </div>
          </div>
        </Wallpaper>
      </Reveal>
    </div>
  );
}
