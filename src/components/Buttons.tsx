import { cx } from "./layout";

const sizes = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-6 text-[15px]",
} as const;

/**
 * The primary action, until the download is ready: a white pill that says so. It isn't a link, so it
 * has no hover or press state; it becomes the download button when there is one.
 */
export function ComingSoon({ size = "md", className }: { size?: keyof typeof sizes; className?: string }) {
  return (
    <p
      className={cx(
        "inline-flex w-fit cursor-default items-center justify-center rounded-full bg-ink font-medium whitespace-nowrap text-black shadow-[0_1px_0_rgba(255,255,255,0.6)_inset,0_8px_24px_-8px_rgba(255,255,255,0.25)] select-none",
        sizes[size],
        className,
      )}
    >
      Coming soon
    </p>
  );
}

/** The call to action under a headline. */
export function Actions({ center, className }: { center?: boolean; className?: string }) {
  return (
    <div className={cx("flex w-full", center && "sm:justify-center", className)}>
      <ComingSoon className="max-sm:w-full" />
    </div>
  );
}
