/**
 * The pill buttons' classes. They live in a plain module so the changelog, which vite.config.ts builds as
 * static HTML, draws the same Download button as the React pages.
 */

export const buttonSizes = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-6 text-[15px]",
} as const;

export type ButtonSize = keyof typeof buttonSizes;

export const pill =
  "inline-flex w-fit items-center justify-center rounded-full font-medium whitespace-nowrap transition-[background-color,transform] duration-150 select-none active:scale-[0.98]";

/** The primary action's colours: a white pill. */
export const downloadTone =
  "bg-ink text-black shadow-[0_1px_0_rgba(255,255,255,0.6)_inset,0_8px_24px_-8px_rgba(255,255,255,0.25)] hover:bg-white";

/** The second action's colours: glass with a hairline. */
export const secondaryTone = "bg-white/[0.06] text-ink ring-1 ring-white/12 ring-inset hover:bg-white/[0.11]";
