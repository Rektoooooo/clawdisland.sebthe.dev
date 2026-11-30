import type { ReactNode } from "react";
import { Header, Gear, Speaker, Starburst, T } from "../../illustrations/island/parts";
import { Usage, MONO } from "../../illustrations/island/parts";

/** The open island's header row, as the app lays it out (points): Claude's spark and the 5h limit, then `right`. */
export function PanelHeader({ right }: { right: ReactNode }) {
  return (
    <Header
      gap={7}
      right={
        <div className="flex items-center gap-1.5">
          {right}
          <span className="flex size-6 items-center justify-center" style={{ color: T.textSecondary }}>
            <Speaker />
          </span>
          <span className="flex size-6 items-center justify-center" style={{ color: T.textSecondary }}>
            <Gear />
          </span>
        </div>
      }
    >
      <Starburst />
      <span className={`flex items-center gap-[7px] text-[11px] leading-none font-bold ${MONO}`}>
        <Usage label="5h" pct="44%" color={T.usageOK} reset="" />
      </span>
    </Header>
  );
}

/**
 * A slice of the open island, drawn in points at `scale` and centred at the top of its stage: black with
 * the island's 20pt corners, its content laid out like the app.
 */
export function Panel({
  scale,
  width = 262,
  top = 16,
  children,
  className = "",
  bg = "#000",
}: {
  scale: number;
  width?: number;
  top?: number;
  children: ReactNode;
  className?: string;
  bg?: string;
}) {
  return (
    <div
      className={`absolute left-1/2 font-system [-webkit-font-smoothing:auto] ${className}`}
      style={{ top, width, marginLeft: -width / 2, transform: `scale(${scale})`, transformOrigin: "50% 0" }}
    >
      <div className="rounded-[20px]" style={{ background: bg, boxShadow: "0 18px 40px -12px rgb(0 0 0 / 0.7)" }}>
        {children}
      </div>
    </div>
  );
}
