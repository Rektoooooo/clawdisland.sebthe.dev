import { useOnScreen } from "../../lib/motion";
import { cx } from "../../components/layout";
import "./privacy.css";

function Node({ title, sub, strong }: { title: string; sub: string; strong?: boolean }) {
  return (
    <div
      className={cx(
        "flex w-full shrink-0 flex-col rounded-xl border px-4 py-3 lg:w-[160px]",
        strong ? "border-brand/35 bg-brand/[0.07]" : "border-white/10 bg-surface-2",
      )}
    >
      <span className="font-display text-[15px] font-medium text-ink">{title}</span>
      <span className="mt-0.5 text-[12.5px] text-muted-foreground">{sub}</span>
    </div>
  );
}

/** One link: the event goes forward (blue), the decision comes back (coral). */
function Link({ label, delay, back }: { label: string; delay: number; back: number }) {
  return (
    <div className="plink" aria-hidden="true">
      <div className="pline">
        <i className="pdot pdot-f" style={{ ["--d" as string]: `${delay}s` }} />
      </div>
      <span className="order-last font-system-mono text-[11px] whitespace-nowrap text-muted-foreground lg:order-none">
        {label}
      </span>
      <div className="pline">
        <i className="pdot pdot-r" style={{ ["--d" as string]: `${back}s` }} />
      </div>
    </div>
  );
}

/**
 * Where your data goes: inside "Your Mac" the hook, the bridge and the island, with the decision flowing
 * back; outside, one dashed optional line to Anthropic's usage endpoint. Matches the README's "How it works".
 */
export function Diagram() {
  const [ref, on] = useOnScreen<HTMLDivElement>("0px");
  return (
    <div
      ref={ref}
      data-run={on}
      className="pflow"
      role="img"
      aria-label="Claude Code sends a hook event to the clawd-bridge, which passes it over a Unix socket to Clawd Island; your decision flows back. Everything stays on your Mac. One optional request goes to Anthropic's usage endpoint."
    >
      <div className="relative rounded-3xl border border-white/12 bg-[radial-gradient(80%_100%_at_50%_0%,rgb(255_255_255/0.035),transparent_70%)] px-5 pt-9 pb-6 lg:px-7">
        <span className="absolute -top-3 left-6 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-background px-3 py-1 text-[12px] font-medium text-ink/80">
          <span className="size-1.5 rounded-full bg-led-green shadow-[0_0_6px_rgb(48_209_88/0.8)]" />
          Your Mac
        </span>
        <div className="flex flex-col items-stretch lg:flex-row lg:items-center">
          <Node title="Claude Code" sub="in your terminal or the Claude app" />
          <Link label="hook" delay={0} back={3.3} />
          <Node title="clawd-bridge" sub="a tiny binary, one per hook" />
          <Link label="Unix socket" delay={0.9} back={2.4} />
          <Node title="Clawd Island" sub="the app on your menu bar" strong />
        </div>
        <p className="mt-6 text-[13px] text-muted-foreground">
          Sessions, prompts and replies stay in this box, in a file on your Mac.
        </p>
      </div>
      {/* The one optional request, outside the box. */}
      <div className="flex flex-col items-stretch lg:items-end lg:pr-7">
        <div className="flex h-12 w-full justify-center lg:w-[160px]" aria-hidden="true">
          <div
            className="relative h-full w-[2px] overflow-hidden"
            style={{ borderLeft: "1px dashed rgb(255 255 255 / 0.24)" }}
          >
            <i className="pdim" style={{ left: -1, width: 2 }} />
          </div>
        </div>
        <div className="flex w-full flex-col gap-2 rounded-xl border border-dashed border-white/15 px-4 py-3 lg:w-[420px] lg:flex-row lg:items-center lg:gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-medium text-ink/80">Anthropic usage endpoint</p>
            <p className="mt-0.5 text-[12.5px] leading-5 text-muted-foreground">
              Optional · your usage limits, using Claude Code&apos;s sign-in
            </p>
          </div>
          <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
            <span className="relative inline-block h-[18px] w-[30px] rounded-full bg-white/12" aria-hidden="true">
              <span className="absolute top-[2px] left-[2px] size-[14px] rounded-full bg-white/45" />
            </span>
            Turn it off in Settings › Usage
          </div>
        </div>
      </div>
    </div>
  );
}
