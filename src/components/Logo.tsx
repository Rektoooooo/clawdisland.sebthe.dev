import icon from "../assets/icon.png";
import { cx } from "./layout";

export function Logo({ className }: { className?: string }) {
  return (
    <a
      href="#top"
      className={cx("group flex items-center gap-2.5 select-none", className)}
      aria-label="Clawd Island home"
    >
      <img
        src={icon}
        alt=""
        width={28}
        height={28}
        className="size-7 rounded-[7px] transition-transform duration-300 group-hover:-rotate-6"
      />
      <span className="font-display text-[19px] leading-none font-[550] tracking-[-0.02em]">Clawd Island</span>
    </a>
  );
}
