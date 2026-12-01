import { Fragment } from "react";
import { Check, KeyRound } from "lucide-react";
import { T } from "../../illustrations/island/parts";

/**
 * A path or command that may wrap only after its slashes, so a phone never splits a name or an argument
 * from its command.
 */
function Path({ text, className = "text-[12.5px] text-ink/85" }: { text: string; className?: string }) {
  return (
    <code className={`font-system-mono leading-5 [overflow-wrap:anywhere] ${className}`}>
      {text
        .replaceAll(" ", "\u00a0")
        .split("/")
        .map((part, i) => (
          <Fragment key={i}>
            {i > 0 && "/"}
            {i > 0 && <wbr />}
            {part}
          </Fragment>
        ))}
    </code>
  );
}

/** The sudoers rule's commands, as AwakeSetup.sudoersRule writes them: these four and nothing else. */
const RULE = [
  "/usr/bin/pmset -a disablesleep 1",
  "/usr/bin/pmset -a disablesleep 0",
  "/Library/PrivilegedHelperTools/clawdisland-led blink",
  "/Library/PrivilegedHelperTools/clawdisland-led reset",
];

/**
 * StayAwake's one administrator prompt (the README's "StayAwake and your password"): why it asks, then
 * exactly what it installs, the rule's four commands word for word, and how to take it all out.
 */
export function StayAwakeCard() {
  return (
    <div className="rounded-2xl border border-white/8 bg-surface p-2.5">
      <div className="grid gap-2.5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col px-3 pt-3 pb-1 md:px-3.5 lg:justify-center lg:py-4">
          <div className="flex items-center gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand/10 ring-1 ring-brand/25">
              <KeyRound className="size-4 text-brand-content" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h3 className="font-display text-base font-medium text-ink">One password prompt, for StayAwake only</h3>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            StayAwake, the built-in keep-awake, is opt-in and the only part that needs admin rights: only root can keep
            a closed Mac awake. You type your password into macOS&apos;s own dialog, never into Clawd Island.
          </p>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            <span className="mr-1 inline-flex h-[22px] items-center rounded-md bg-white/[0.08] px-2 text-[12.5px] text-ink/85 ring-1 ring-white/12">
              Remove…
            </span>{" "}
            in Settings › StayAwake deletes both, with one more prompt. Quitting hands sleep back.
          </p>
        </div>

        <div className="rounded-xl bg-[#08080b] p-4 ring-1 ring-white/6 sm:p-5">
          <p className="text-[11px] font-medium tracking-wide text-white/45 uppercase">It installs exactly</p>
          <div className="mt-3">
            <Path text="/etc/sudoers.d/clawdisland" className="text-[12.5px] text-ink" />
            <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
              A rule for your user only, checked with visudo, that lets these run without a password:
            </p>
            <ul className="mt-2.5 flex flex-col gap-1.5">
              {RULE.map((c) => (
                <li key={c} className="flex items-start gap-2">
                  <Check
                    className="mt-[3px] size-3.5 shrink-0"
                    style={{ color: T.usageOK }}
                    strokeWidth={2.25}
                    aria-hidden="true"
                  />
                  <Path text={c} className="text-[11.5px] text-ink/75 sm:text-[12.5px]" />
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[13px] leading-5 text-muted-foreground">Nothing else.</p>
          </div>
          <div className="mt-4 border-t border-white/8 pt-4">
            <Path text="/Library/PrivilegedHelperTools/clawdisland-led" className="text-[12.5px] text-ink" />
            <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
              A tiny helper that blinks the MagSafe light, copied out of the app into a root-owned folder.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
