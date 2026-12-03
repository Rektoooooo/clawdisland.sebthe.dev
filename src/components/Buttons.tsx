import type { CSSProperties } from "react";
import { BUY_URL, DOWNLOAD_URL, MACOS_LINE, PRICE_FROM, TRIAL_LINE } from "../lib/product";
import { buttonSizes as sizes, downloadTone, pill, secondaryTone } from "./buttonStyles";
import { cx } from "./layout";

/** The primary action: a white pill that downloads the newest DMG (GitHub serves it as a download). */
export function DownloadButton({
  size = "md",
  label = "Download for Mac",
  className,
}: {
  size?: keyof typeof sizes;
  label?: string;
  className?: string;
}) {
  return (
    <a href={DOWNLOAD_URL} className={cx(pill, downloadTone, sizes[size], className)}>
      {label}
    </a>
  );
}

/** The second action: Polar's checkout in a new tab, priced from the one-Mac tier as the app's Settings is. */
export function BuyButton({ size = "md", className }: { size?: keyof typeof sizes; className?: string }) {
  return (
    <a href={BUY_URL} target="_blank" rel="noopener" className={cx(pill, secondaryTone, sizes[size], className)}>
      Buy · from {PRICE_FROM}
    </a>
  );
}

/** The call to action under a headline: download first, buy beside it (stacked, full width, on a phone). */
export function Actions({ center, className }: { center?: boolean; className?: string }) {
  return (
    <div className={cx("flex w-full flex-col gap-3 sm:flex-row", center && "sm:justify-center", className)}>
      <DownloadButton className="max-sm:w-full" />
      <BuyButton className="max-sm:w-full" />
    </div>
  );
}

/** The two lines under the buttons: how the trial works, and which Macs it runs on. */
export function Fineprint({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={cx("text-sm leading-6", className)} style={style}>
      <p className="text-ink/75">{TRIAL_LINE}</p>
      <p className="text-muted-foreground">{MACOS_LINE}</p>
    </div>
  );
}
