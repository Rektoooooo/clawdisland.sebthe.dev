import type { CSSProperties, ReactNode } from "react";

/** A macOS window, drawn in points: traffic lights, a centred title, a hairline and the soft shadow of an inactive/active window. */
export function Window({
  title,
  left,
  top,
  width,
  height,
  active = true,
  bg,
  titleBar,
  children,
  style,
}: {
  title?: ReactNode;
  left: number;
  top: number;
  width: number;
  height: number;
  active?: boolean;
  bg: string;
  titleBar: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      className="absolute overflow-hidden rounded-[10px] font-system"
      style={{
        left,
        top,
        width,
        height,
        background: bg,
        boxShadow: active
          ? "0 0 0 0.5px rgb(255 255 255 / 0.16), 0 0 0 1px rgb(0 0 0 / 0.6), 0 22px 50px -8px rgb(0 0 0 / 0.65), 0 8px 18px -4px rgb(0 0 0 / 0.4)"
          : "0 0 0 0.5px rgb(255 255 255 / 0.1), 0 0 0 1px rgb(0 0 0 / 0.5), 0 14px 34px -8px rgb(0 0 0 / 0.5)",
        ...style,
      }}
    >
      <div
        className="relative flex items-center border-b border-black/40 px-[13px]"
        style={{ height: 28, background: titleBar }}
      >
        <span className="flex gap-2" aria-hidden="true">
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} className="size-3 rounded-full" style={{ background: active ? c : "#4b4b4f" }} />
          ))}
        </span>
        {title && (
          <span
            className="absolute inset-x-0 text-center text-[12.5px] font-medium text-white/60"
            style={{ opacity: active ? 1 : 0.6 }}
          >
            {title}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
