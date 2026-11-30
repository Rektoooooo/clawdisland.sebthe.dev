/**
 * A small spring solver with SwiftUI's parameters: `spring(response:dampingFraction:)`. The shape of the
 * island is stepped here once per animation frame and written straight to the DOM, so nothing
 * re-renders while it moves, and an interrupted spring simply continues from its current value and
 * velocity towards the new target.
 */
export type SpringCfg = { response: number; damping: number };

/** Theme.swift's `Motion` springs. */
export const SPRINGS = {
  expand: { response: 0.3, damping: 0.8 },
  collapse: { response: 0.42, damping: 0.84 },
  morph: { response: 0.42, damping: 0.72 },
  powerOn: { response: 0.55, damping: 0.58 },
  resize: { response: 0.35, damping: 0.85 },
  bounce: { response: 0.22, damping: 0.55 },
  wing: { response: 0.42, damping: 0.78 },
} as const satisfies Record<string, SpringCfg>;

const SUBSTEP = 1 / 240;
const EPS = 0.004;

export class Spring {
  x: number;
  v = 0;
  target: number;
  cfg: SpringCfg = SPRINGS.morph;

  constructor(x: number) {
    this.x = x;
    this.target = x;
  }

  to(target: number, cfg: SpringCfg) {
    this.target = target;
    this.cfg = cfg;
  }

  jump(x: number) {
    this.x = this.target = x;
    this.v = 0;
  }

  get resting() {
    return Math.abs(this.x - this.target) < EPS && Math.abs(this.v) < EPS;
  }

  /** Advances by `dt` seconds (a unit mass: stiffness (2π/response)², damping 4πζ/response). */
  step(dt: number) {
    if (this.resting) {
      this.x = this.target;
      this.v = 0;
      return;
    }
    const w = (2 * Math.PI) / this.cfg.response;
    const k = w * w;
    const c = 2 * this.cfg.damping * w;
    let left = Math.min(dt, 0.05);
    while (left > 0) {
      const h = Math.min(SUBSTEP, left);
      this.v += (-k * (this.x - this.target) - c * this.v) * h;
      this.x += this.v * h;
      left -= h;
    }
  }
}

/** The island's black shape: extents from the camera's centre, its top edge, height and corner radius. */
export type Rect = { l: number; r: number; top: number; h: number; radius: number };
const KEYS = ["l", "r", "top", "h", "radius"] as const;

/** One spring per edge, so a shape that is interrupted mid-way carries its momentum into the next. */
export class ShapeSpring {
  private s: Record<(typeof KEYS)[number], Spring>;

  constructor(rect: Rect) {
    this.s = Object.fromEntries(KEYS.map((k) => [k, new Spring(rect[k])])) as typeof this.s;
  }

  to(rect: Rect, cfg: SpringCfg) {
    KEYS.forEach((k) => this.s[k].to(rect[k], cfg));
  }

  jump(rect: Rect) {
    KEYS.forEach((k) => this.s[k].jump(rect[k]));
  }

  step(dt: number) {
    KEYS.forEach((k) => this.s[k].step(dt));
  }

  get resting() {
    return KEYS.every((k) => this.s[k].resting);
  }

  /** The current rect, kept sane while a bouncy spring overshoots. */
  get rect(): Rect {
    const v = (k: (typeof KEYS)[number]) => this.s[k].x;
    const h = Math.max(2, v("h"));
    return {
      l: Math.max(1, v("l")),
      r: Math.max(1, v("r")),
      top: v("top"),
      h,
      radius: Math.min(Math.max(0, v("radius")), h / 2 + 0.01),
    };
  }
}
