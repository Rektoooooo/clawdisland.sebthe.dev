import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cx } from "./layout";
import { GITHUB, INSTALL_COMMAND } from "../lib/links";

/** GitHub's mark (lucide dropped its brand icons in v1). */
function GitHubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

const sizes = {
  sm: "h-9 gap-1.5 px-3.5 text-sm",
  md: "h-11 gap-2 px-5 text-[15px]",
} as const;

/** The primary action: a white pill that opens the repository. */
export function GitHubButton({
  size = "md",
  label = "Get it on GitHub",
  className,
}: {
  size?: keyof typeof sizes;
  label?: string;
  className?: string;
}) {
  return (
    <a
      href={GITHUB}
      target="_blank"
      rel="noreferrer"
      className={cx(
        "inline-flex w-fit items-center justify-center rounded-full bg-ink font-medium whitespace-nowrap text-black shadow-[0_1px_0_rgba(255,255,255,0.6)_inset,0_8px_24px_-8px_rgba(255,255,255,0.25)] transition-[transform,background-color] duration-150 ease-out hover:bg-white active:scale-[0.98]",
        sizes[size],
        className,
      )}
    >
      <GitHubMark className={size === "sm" ? "size-4" : "size-[18px]"} />
      {label}
    </a>
  );
}

/** The install command as a mono chip with a copy button. It always copies the full command. */
export function InstallChip({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(INSTALL_COMMAND);
    } catch {
      // Clipboard can be blocked (insecure origin, permissions); fall back to a hidden textarea.
      const ta = document.createElement("textarea");
      ta.value = INSTALL_COMMAND;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        return;
      } finally {
        ta.remove();
      }
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div
      className={cx(
        "flex h-11 w-full min-w-0 items-center rounded-full border border-white/10 bg-surface pr-1 pl-4 font-mono text-[13px] shadow-[0_1px_0_rgba(255,255,255,0.04)_inset] sm:max-w-md",
        className,
      )}
    >
      <span aria-hidden="true" className="mr-2 text-brand-content select-none">
        $
      </span>
      <code className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,#000_calc(100%-40px),transparent)] whitespace-nowrap text-ink/85">
        {INSTALL_COMMAND}
      </code>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : "Copy the install command"}
        className="ml-1 flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 font-sans text-xs font-medium text-ink/80 transition-colors hover:bg-white/8 hover:text-ink"
      >
        {copied ? (
          <>
            <Check className="size-3.5 text-led-green" aria-hidden="true" />
            Copied
          </>
        ) : (
          <Copy className="size-3.5" aria-hidden="true" />
        )}
        <span className="sr-only" aria-live="polite">
          {copied ? "Copied to clipboard" : ""}
        </span>
      </button>
    </div>
  );
}

/** Both actions side by side (stacked on phones). */
export function Actions({ center, className }: { center?: boolean; className?: string }) {
  return (
    <div
      className={cx("flex w-full flex-col gap-3 sm:flex-row sm:items-center", center && "sm:justify-center", className)}
    >
      <GitHubButton className="max-sm:w-full" />
      <InstallChip />
    </div>
  );
}
