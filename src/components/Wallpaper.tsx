import type { ReactNode } from "react";
import { cx } from "./layout";

/** A desktop-wallpaper panel for product shots, with an optional fake menu-bar band along the top. */
export function Wallpaper({
  className,
  id,
  cool,
  menuBar,
  children,
}: {
  className?: string;
  cool?: boolean;
  menuBar?: boolean;
  id?: string;
  children?: ReactNode;
}) {
  return (
    <div
      id={id}
      className={cx(
        "relative overflow-hidden rounded-3xl border border-white/8 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.85)]",
        cool ? "wallpaper-cool" : "wallpaper",
        className,
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 dot-grid" />
      {menuBar && <MenuBar />}
      <div className="relative h-full">{children}</div>
    </div>
  );
}

/** The translucent top edge of a Mac screen. Decorative. */
export function MenuBar() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-7 items-center justify-between bg-black/25 px-4 text-[11px] font-medium text-white/60 backdrop-blur-sm"
    >
      <span className="flex gap-4">
        <span className="size-2.5 rounded-full bg-white/50" />
        <span>Terminal</span>
        <span className="hidden sm:inline">Shell</span>
        <span className="hidden sm:inline">Edit</span>
        <span className="hidden sm:inline">View</span>
        <span className="hidden md:inline">Window</span>
      </span>
      <span className="flex items-center gap-3">
        <span className="hidden h-2.5 w-5 rounded-[3px] border border-white/40 sm:block" />
        <span>Tue 9:41</span>
      </span>
    </div>
  );
}
