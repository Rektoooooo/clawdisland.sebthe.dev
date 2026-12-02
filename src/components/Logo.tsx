import { useState } from "react";
import { LiveIcon } from "./LiveIcon";
import { cx } from "./layout";

/**
 * The live app icon and the name. `href` is the top of the page on the home page, and the home page
 * itself everywhere else. Hovering or focusing it makes Clawd wave hello.
 */
export function Logo({
  href = "#top",
  label = "Clawd Island home",
  className,
}: {
  href?: string;
  label?: string;
  className?: string;
}) {
  const [waving, setWaving] = useState(false);
  const wave = () => setWaving(true);
  const rest = () => setWaving(false);
  return (
    <a
      href={href}
      aria-label={label}
      onPointerEnter={wave}
      onPointerLeave={rest}
      onFocus={wave}
      onBlur={rest}
      className={cx("flex items-center gap-2.5 select-none", className)}
    >
      <LiveIcon waving={waving} />
      <span className="font-display text-[19px] leading-none font-[550] tracking-[-0.02em]">Clawd Island</span>
    </a>
  );
}
