import type { CSSProperties } from "react";

/**
 * An LED matrix, as PixelMascot.swift's `LEDGrid`: every lit cell a rounded square (0.90 of its cell,
 * radius 0.18) over a 45% underlay so the hairline gaps glow dimly, a faint top highlight, a stable
 * per-cell brightness jitter, and a soft bloom of the same sprite behind it. `levels[row][col]`:
 * 0 = no cell, -1 = an eye (a dark square), else brightness 0...1.
 */
function Cells({ levels, color, pixel, eyes }: { levels: number[][]; color: string; pixel: number; eyes: boolean }) {
  const inset = 0.05;
  const side = 0.9;
  const out: React.ReactNode[] = [];
  levels.forEach((row, r) =>
    row.forEach((level, c) => {
      if (level === 0) return;
      if (level < 0) {
        if (eyes) {
          out.push(
            <rect key={`${r}-${c}`} x={c + inset} y={r + inset} width={side} height={side} rx={0.15} fill="#000" />,
          );
        }
        return;
      }
      const jitter = 1 + 0.14 * (((r * 7 + c * 13) % 11) / 5 - 1);
      const b = Math.min(1, level * jitter);
      out.push(
        <g key={`${r}-${c}`} fill={color}>
          <rect x={c} y={r} width={1} height={1} fillOpacity={0.45 * b} />
          <rect x={c + inset} y={r + inset} width={side} height={side} rx={0.18} fillOpacity={b} />
          <rect
            x={c + inset + 0.18}
            y={r + inset}
            width={side - 0.36}
            height={0.5 / pixel}
            fill="#fff"
            fillOpacity={0.32 * b}
          />
        </g>,
      );
    }),
  );
  return <>{out}</>;
}

export function LedGrid({
  levels,
  pixel,
  color,
  bloom = true,
  className,
  style,
}: {
  levels: number[][];
  pixel: number;
  color: string;
  bloom?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const cols = levels[0]?.length ?? 0;
  const rows = levels.length;
  const common = {
    width: cols * pixel,
    height: rows * pixel,
    viewBox: `0 0 ${cols} ${rows}`,
    "aria-hidden": true,
  } as const;
  return (
    <span
      className={`relative block shrink-0 ${className ?? ""}`}
      style={{ width: cols * pixel, height: rows * pixel, ...style }}
    >
      {bloom && (
        <>
          {/* A wide soft halo and a tight bloom, like the app's two blurred copies. */}
          <svg
            {...common}
            className="pointer-events-none absolute inset-0 overflow-visible"
            style={{ filter: `blur(${2.4 * pixel}px)`, opacity: 0.45 }}
          >
            <Cells levels={levels} color={color} pixel={pixel} eyes={false} />
          </svg>
          <svg
            {...common}
            className="pointer-events-none absolute inset-0 overflow-visible"
            style={{ filter: `blur(${0.9 * pixel}px)`, opacity: 0.7 }}
          >
            <Cells levels={levels} color={color} pixel={pixel} eyes={false} />
          </svg>
        </>
      )}
      <svg {...common} className="absolute inset-0 overflow-visible">
        <Cells levels={levels} color={color} pixel={pixel} eyes />
      </svg>
    </span>
  );
}
