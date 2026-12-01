import { useLayoutEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Folder, Gauge, ListTree, MessageSquare, Reply, ShieldCheck } from "lucide-react";
import { Clawd, Glyph, LedClock, type MoodId } from "../../components/led";
import { useLedTime } from "../../components/led/clock";
import { cx } from "../../components/layout";
import appIcon from "../../assets/icon.png";
import polarIcon from "../../assets/privacy/polar.webp";

/** One round of the scene, in seconds: the update check goes out once per round. */
const LOOP = 9;
/** The still frame (reduced motion, screenshots): Clawd looking over the update check at the door. */
export const STILL_AT = 3 * LOOP + 3.7;

/** What the island handles, and keeps on your Mac (the README's Privacy: sessions.json, the socket, /usage). */
const INSIDE: { icon: LucideIcon; label: string }[] = [
  { icon: MessageSquare, label: "Your prompts" },
  { icon: Reply, label: "Claude’s replies" },
  { icon: ListTree, label: "Session titles" },
  { icon: Folder, label: "Folders" },
  { icon: Gauge, label: "Usage limits" },
  { icon: ShieldCheck, label: "Allow · Deny" },
];

/**
 * The README's two network requests, and nothing else. Each is its own entry, so one can be dropped
 * without touching the scene (the update check, first, is the one that plays).
 */
const EXITS = [
  { id: "update", icon: appIcon, title: "Update check", host: "clawdisland.sebthe.dev", text: "Once a day" },
  {
    id: "license",
    icon: polarIcon,
    title: "License",
    host: "api.polar.sh",
    text: "Your key and Mac model, when you activate or remove it",
  },
] as const;

type P = { x: number; y: number };
type Curve = [P, P, P, P];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** 0 before `a`, 1 after `b`, eased between. */
const ease = (a: number, b: number, u: number) => {
  const x = clamp01((u - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const lerp = (p: P, q: P, k: number): P => ({ x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k });
const bezier = ([p0, p1, p2, p3]: Curve, k: number): P => {
  const m = 1 - k;
  const [a, b, c, d] = [m * m * m, 3 * m * m * k, 3 * m * k * k, k * k * k];
  return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y };
};
const curvePath = ([p0, p1, p2, p3]: Curve) => `M${p0.x} ${p0.y}C${p1.x} ${p1.y} ${p2.x} ${p2.y} ${p3.x} ${p3.y}`;
/** A triangle wave, 0 → 1 → 0 over one period: a chip crossing the room and back. */
const tri = (v: number) => 1 - Math.abs(2 * (((v % 1) + 1) % 1) - 1);

const CHIP_H = 24;
type Room = { x0: number; y0: number; x1: number; y1: number };
type Door = { x: number; y: number; half: number };
type Card = { x: number; y: number; w: number; h: number };

/**
 * The layout, in px from the stage's width. Wide: the room on the left with its one door in the right
 * wall and the two exits beside it. Narrow (a phone): the door in the floor, the exits stacked below.
 * Clawd stands in the doorway; for the update check he steps along it (down, or back into the room)
 * and it goes out past him.
 */
function layout(W: number) {
  if (W >= 760) {
    const H = 340;
    const outW = Math.min(320, Math.max(250, W * 0.28));
    const room = { x0: 20, y0: 40, x1: W - outW - 20 - 120, y1: H - 20 };
    const door = { x: room.x1, y: (room.y0 + room.y1) / 2, half: 66 };
    const cardX = W - 20 - outW;
    const cards: Card[] = [door.y - 74, door.y + 74].map((cy) => ({ x: cardX, y: cy - 50, w: outW, h: 100 }));
    const from = { x: door.x + 86, y: door.y };
    const curves = cards.map((c): Curve => [
      from,
      { x: from.x + 30, y: from.y },
      { x: c.x - 30, y: c.y + 50 },
      { x: c.x, y: c.y + 50 },
    ]);
    const pixel = 10;
    return {
      wide: true,
      W,
      H,
      room,
      door,
      cards,
      paths: curves.map(curvePath),
      route: curves[0],
      pixel,
      lanes: lanes(room, door, true, pixel),
      hold: { x: door.x - 3.5 * pixel - 12 - 62, y: door.y },
      come: { x: door.x - 3.5 * pixel - 12 - 62 - 120, y: door.y },
      via: { x: door.x, y: door.y },
      aside: { x: 0, y: 44 },
    };
  }
  const room = { x0: 12, y0: 36, x1: W - 12, y1: 330 };
  // A wider stage (a tablet) gets a bigger Clawd, and a door wide enough for him and his glyph.
  const pixel = W >= 520 ? 8 : 6;
  const door = { x: W / 2, y: room.y1, half: Math.max(64, Math.round(8.3 * pixel + 8)) };
  const cw = W - 12 - 30;
  const c1 = { x: 12, y: room.y1 + 46, w: cw, h: 84 };
  const c2 = { x: 12, y: c1.y + c1.h + 14, w: cw, h: 100 };
  const from = { x: door.x, y: door.y + 18 };
  const route: Curve = [from, { x: from.x, y: from.y + 10 }, { x: from.x, y: c1.y - 10 }, { x: from.x, y: c1.y }];
  // The license line runs down the right margin, past the update card, into its own.
  const rx = W - 15;
  const cy2 = c2.y + c2.h / 2;
  const toLicense = `M${from.x + 10} ${from.y}C${from.x + 40} ${from.y + 4} ${rx} ${from.y + 6} ${rx} ${c1.y + 8}L${rx} ${cy2 - 10}Q${rx} ${cy2} ${c2.x + c2.w} ${cy2}`;
  const hold = { x: door.x - 3.5 * pixel - 10 - 52, y: room.y1 - 24 };
  return {
    wide: false,
    W,
    H: c2.y + c2.h + 12,
    room,
    door,
    cards: [c1, c2],
    paths: [curvePath(route), toLicense],
    route,
    pixel,
    lanes: lanes(room, door, false, pixel),
    hold,
    come: { x: hold.x, y: hold.y - 44 },
    via: { x: door.x, y: hold.y },
    aside: { x: 0, y: -(4 * pixel + 28) },
  };
}
type G = ReturnType<typeof layout>;

/** One lane per chip; the chips cross the room on them and turn at the walls (or short of the door). */
function lanes(room: Room, door: Door, wide: boolean, pixel: number) {
  const top = room.y0 + 34;
  const n = INSIDE.length;
  // Wide: half the lanes above the door's line and half below, so the update check walks to the door
  // along a clear corridor. A phone: the lowest lane stays clear of Clawd stepping back, and his glyph.
  const ys = wide
    ? INSIDE.map((_, i) => {
        const half = n / 2;
        const [a, b] = i < half ? [top, door.y - 30] : [door.y + 30, room.y1 - 26];
        return a + ((b - a) * (i % half)) / (half - 1);
      })
    : INSIDE.map((_, i) => top + ((room.y1 - 90 - (pixel - 6) * 6 - top) * i) / (n - 1));
  return ys.map((y) => {
    const atDoor = wide && Math.abs(y - door.y) < door.half + CHIP_H / 2;
    return { y, min: room.x0 + 10, max: atDoor ? door.x - 3.5 * pixel - 14 : room.x1 - 10, atDoor };
  });
}

/** The room's wall, with one gap: the door (in the right wall, or in the floor on a phone). */
function wallPath(r: Room, d: Door, wide: boolean, rad = 22) {
  const arc = (x: number, y: number) => `A${rad} ${rad} 0 0 1 ${x} ${y}`;
  const loop = [
    `L${r.x0 + rad} ${r.y1}`,
    arc(r.x0, r.y1 - rad),
    `L${r.x0} ${r.y0 + rad}`,
    arc(r.x0 + rad, r.y0),
    `L${r.x1 - rad} ${r.y0}`,
    arc(r.x1, r.y0 + rad),
  ];
  if (wide)
    return [
      `M${r.x1} ${d.y + d.half}`,
      `L${r.x1} ${r.y1 - rad}`,
      arc(r.x1 - rad, r.y1),
      ...loop,
      `L${r.x1} ${d.y - d.half}`,
    ].join("");
  return [
    `M${d.x - d.half} ${r.y1}`,
    ...loop,
    `L${r.x1} ${r.y1 - rad}`,
    arc(r.x1 - rad, r.y1),
    `L${d.x + d.half} ${r.y1}`,
  ].join("");
}

/**
 * Privacy, as a picture: your Mac is a room, and what the island handles (prompts, replies, sessions,
 * usage, your answers) crosses it and turns at the walls. Clawd stands in its one door. Once a round the
 * update check comes to him: he looks it over (Searching), steps aside (Done), and it goes out to
 * clawdisland.sebthe.dev. The license request has its own exit, used only when you activate or remove a
 * key. The update switch works like the one in Settings › About. Everything is a function of the LED clock,
 * so a frozen moment (`still`) draws exactly what the moving scene shows then.
 */
export function Guard({ width, still }: { width: number; still: number | null }) {
  const [updates, setUpdates] = useState(true);
  const g = layout(Math.max(300, width));
  const c = g.cards[0];
  return (
    <div className="relative" style={{ height: g.H }}>
      <LedClock.Provider value={{ frozenAt: still ?? undefined }}>
        <Scene g={g} updates={updates} />
      </LedClock.Provider>
      {/* The update switch, over its card's corner: a real control, apart from the drawing. */}
      <button
        type="button"
        role="switch"
        aria-checked={updates}
        aria-label="Check for updates automatically"
        onClick={() => setUpdates((v) => !v)}
        className="absolute flex h-7 w-11 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        style={{ left: c.x + c.w - 50, top: c.y + 7 }}
      >
        <span
          className={cx(
            "relative inline-block h-[18px] w-[30px] rounded-full transition-colors duration-200",
            updates ? "bg-led-green/80" : "bg-white/14",
          )}
        >
          <span
            className="absolute top-[2px] left-[2px] size-[14px] rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.4)] transition-transform duration-200"
            style={{ transform: updates ? "translateX(12px)" : "none" }}
          />
        </span>
      </button>
    </div>
  );
}

function Scene({ g, updates }: { g: G; updates: boolean }) {
  const [ref, t] = useLedTime<HTMLDivElement>();
  const u = ((t % LOOP) + LOOP) % LOOP;
  const widths = useChipWidths();

  // The update check's round: to the door, looked over, let past, answered. Off: Clawd just keeps watch.
  const on = updates;
  const mood: MoodId = !on ? "idle" : u >= 3.0 && u < 4.3 ? "searching" : u >= 4.3 && u < 5.8 ? "done" : "idle";
  const aside = on ? ease(4.3, 4.5, u) - ease(5.0, 5.25, u) : 0;
  const packetOpacity = on ? ease(2.2, 2.55, u) * (1 - ease(5.3, 5.55, u)) : 0;
  const packet =
    u < 4.5
      ? lerp(g.come, g.hold, ease(2.2, 3.0, u))
      : u < 4.7
        ? lerp(g.hold, g.via, ease(4.5, 4.7, u))
        : u < 4.85
          ? lerp(g.via, g.route[0], ease(4.7, 4.85, u))
          : bezier(g.route, ease(4.85, 5.5, u));
  const answered = on ? ease(5.5, 5.7, u) * (1 - ease(8.5, 8.9, u)) : 0;

  const cw = 7 * g.pixel;
  const ch = 4 * g.pixel;
  const clawd = { x: g.door.x + g.aside.x * aside - cw / 2, y: g.door.y + g.aside.y * aside - ch / 2 };

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Your Mac drawn as a room: your prompts, Claude's replies, session titles, folders, usage limits and your Allow or Deny answers stay inside it. Clawd stands in its one door. Only two requests go out: the update check to clawdisland.sebthe.dev once a day, which you can turn off, and your license key with your Mac's model to Polar when you activate or remove a license."
      className="absolute inset-0 overflow-hidden"
    >
      {/* The room: a faint floor, the wall with its door, the lines out, and the label. */}
      <div
        className="absolute rounded-[22px]"
        style={{
          left: g.room.x0,
          top: g.room.y0,
          width: g.room.x1 - g.room.x0,
          height: g.room.y1 - g.room.y0,
          background:
            "radial-gradient(90% 120% at 50% 0%, rgb(255 255 255 / 0.04), transparent 70%), rgb(255 255 255 / 0.012)",
        }}
      />
      <svg className="absolute inset-0" width={g.W} height={g.H} aria-hidden="true">
        {g.paths.map((d, i) => (
          <path
            key={EXITS[i].id}
            d={d}
            fill="none"
            stroke="rgb(255 255 255 / 0.22)"
            strokeWidth={1.25}
            strokeDasharray="3 5"
            style={{ opacity: i === 0 && !on ? 0.35 : 1, transition: "opacity 300ms" }}
          />
        ))}
        <path d={wallPath(g.room, g.door, g.wide)} fill="none" stroke="rgb(255 255 255 / 0.2)" strokeWidth={1.5} />
        {/* The door's two posts. */}
        {(g.wide
          ? [
              { x: g.door.x, y: g.door.y - g.door.half },
              { x: g.door.x, y: g.door.y + g.door.half },
            ]
          : [
              { x: g.door.x - g.door.half, y: g.door.y },
              { x: g.door.x + g.door.half, y: g.door.y },
            ]
        ).map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={3} fill="rgb(255 255 255 / 0.45)" />
        ))}
      </svg>
      <span
        className="absolute inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0b0b0e] px-3 py-1 text-[12px] font-medium whitespace-nowrap text-ink/80"
        style={{ left: g.room.x0 + 18, top: g.room.y0 - 13 }}
      >
        <span className="size-1.5 rounded-full bg-led-green shadow-[0_0_6px_rgb(48_209_88/0.8)]" />
        Your Mac
      </span>

      {/* What stays: each chip crosses the room on its lane and turns at the wall, which glows where it's met. */}
      {INSIDE.map((c, i) => {
        const lane = g.lanes[i];
        const w = widths[i] ?? c.label.length * 6.4 + 38;
        const span = Math.max(1, lane.max - lane.min - w);
        const speed = 20 + ((i * 7) % 5) * 5;
        const k = tri((t * speed) / (2 * span) + i * 0.37);
        const x = lane.min + k * span;
        const y = lane.y + Math.sin(t * 0.9 + i * 1.7) * 2 - CHIP_H / 2;
        const glowL = clamp01(1 - (x - lane.min) / 14);
        const glowR = lane.atDoor ? 0 : clamp01(1 - (lane.max - (x + w)) / 14);
        return (
          <div key={c.label}>
            {glowL > 0 && <WallGlow x={g.room.x0} y={lane.y} o={glowL} />}
            {glowR > 0 && <WallGlow x={g.room.x1} y={lane.y} o={glowR} />}
            <span
              data-chip={i}
              className="absolute top-0 left-0 inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-2.5 text-[12px] whitespace-nowrap text-ink/80 ring-1 ring-white/10"
              style={{ height: CHIP_H, transform: `translate(${x}px, ${y}px)` }}
            >
              <c.icon className="size-[13px] text-muted-foreground" strokeWidth={1.75} />
              {c.label}
            </span>
          </div>
        );
      })}

      {/* Clawd, in the doorway, with the glyph of what he's doing beside him (as in the island). */}
      <div className="absolute top-0 left-0" style={{ transform: `translate(${clawd.x}px, ${clawd.y}px)` }}>
        <Clawd mood={mood} pixel={g.pixel} t={t} />
        <div className="absolute bottom-0" style={{ left: cw + g.pixel * 1.2 }}>
          <Glyph mood={mood} pixel={g.pixel * 0.9} t={t} />
        </div>
      </div>

      {/* The two exits. */}
      {EXITS.map((e, i) => {
        const c = g.cards[i];
        const isUpdate = e.id === "update";
        return (
          <div
            key={e.id}
            className={cx(
              "absolute rounded-xl border bg-[#0d0d11] px-3 py-2.5 transition-[opacity,border-color] duration-300",
              isUpdate && answered > 0.5 ? "border-led-green/45" : "border-white/12",
            )}
            style={{ left: c.x, top: c.y, width: c.w, height: c.h, opacity: isUpdate && !on ? 0.55 : 1 }}
          >
            <div className={cx("flex h-[22px] items-center gap-2", isUpdate && "pr-11")}>
              <img
                src={e.icon}
                alt=""
                width={22}
                height={22}
                className={cx("size-[22px] shrink-0", e.id === "license" && "rounded-[5px]")}
              />
              <span className="truncate text-[13.5px] font-medium text-ink">{e.title}</span>
            </div>
            <p className="mt-1.5 truncate font-system-mono text-[11px] leading-4 text-ink/70">{e.host}</p>
            <p className="mt-0.5 text-[12px] leading-4 text-muted-foreground">
              {isUpdate && !on ? "Off" : e.text}
              {isUpdate && answered > 0 && (
                <span className="text-led-green" style={{ opacity: answered }}>
                  {" "}
                  · up to date
                </span>
              )}
            </p>
          </div>
        );
      })}
      {/* The update check, on its way out: over the card it lands on, fading as it arrives. */}
      {packetOpacity > 0 && (
        <span
          className={cx(
            "absolute top-0 left-0 inline-flex items-center rounded-full bg-[#0a84ff]/15 whitespace-nowrap text-ink ring-1 ring-[#0a84ff]/45",
            g.wide ? "gap-1.5 px-2.5 text-[11.5px]" : "gap-1 px-2 text-[11px]",
          )}
          style={{
            height: 22,
            opacity: packetOpacity,
            transform: `translate(${packet.x}px, ${packet.y}px) translate(-50%, -50%) scale(${1 - 0.15 * ease(5.3, 5.55, u)})`,
          }}
        >
          <img src={appIcon} alt="" width={14} height={14} className="size-3.5 rounded-[3.5px]" />
          New version?
        </span>
      )}
    </div>
  );
}

function WallGlow({ x, y, o }: { x: number; y: number; o: number }) {
  return (
    <span
      className="pointer-events-none absolute top-0 left-0 h-10 w-[3px] rounded-full"
      style={{
        transform: `translate(${x - 1.5}px, ${y - 20}px)`,
        opacity: o,
        background: "linear-gradient(transparent, rgb(255 255 255 / 0.7), transparent)",
        boxShadow: "0 0 8px rgb(255 255 255 / 0.25)",
      }}
    />
  );
}

/** Each chip's width, measured once its font has loaded, so it turns exactly at the wall. */
function useChipWidths() {
  const [widths, setWidths] = useState<number[]>([]);
  const done = useRef(false);
  useLayoutEffect(() => {
    const measure = () => {
      const els = document.querySelectorAll<HTMLElement>("#privacy [data-chip]");
      if (els.length === INSIDE.length) setWidths(Array.from(els, (el) => el.offsetWidth));
    };
    if (done.current) return;
    done.current = true;
    measure();
    void document.fonts?.ready.then(measure);
  }, []);
  return widths;
}
