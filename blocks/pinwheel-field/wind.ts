/*
 * The weather. Wind lives on a coarse grid and carries itself along, so a sweep of the pointer
 * becomes a gust that travels on. Every wheel has its own weight, drag and stem.
 */

import type { Wheel } from "./wheels";

const COLS = 44;
const ROWS = 26;

/** Each wheel is reckoned as 30 cm across, whatever its size on the screen. */
const RADIUS = 0.15;
const AREA = Math.PI * RADIUS ** 2;
/** Share of the wind a paper wheel can use, and how fast its tips run compared with the wind. */
const SHARE = 0.15;
const TIP = 0.8;

/** Watts of one wheel from its speed in radians a second: half the density, area and wind cubed. */
export const watts = (speed: number) => {
  const wind = (Math.abs(speed) * RADIUS) / TIP;
  return 0.5 * 1.225 * AREA * wind ** 3 * SHARE;
};

export type Spin = {
  wheel: Wheel;
  /** Hub at rest and radius, in pixels. */
  x: number;
  y: number;
  r: number;
  angle: number;
  speed: number;
  /** How far the wind pushes the hub, and how fast that changes. */
  lean: number;
  sway: number;
};

export class Wind {
  spins: Spin[];
  private u = new Float32Array(COLS * ROWS);
  private v = new Float32Array(COLS * ROWS);
  private spareU = new Float32Array(COLS * ROWS);
  private spareV = new Float32Array(COLS * ROWS);
  private w = 1;
  private h = 1;
  private unit = 1;
  private time = 0;
  /** 1 while there is a breeze, 0 when the air has gone to sleep. */
  breeze = 1;

  constructor(wheels: Wheel[]) {
    this.spins = wheels.map((wheel) => ({
      wheel,
      x: 0,
      y: 0,
      r: 1,
      angle: wheel.turn,
      speed: 0,
      lean: 0,
      sway: 0,
    }));
  }

  size(w: number, h: number, unit: number, tall: boolean) {
    [this.w, this.h, this.unit] = [w, h, unit];
    for (const s of this.spins) {
      const at = tall ? s.wheel.tall : s.wheel.wide;
      s.x = (at.x / 100) * w;
      s.y = (at.y / 100) * h;
      s.r = at.r * unit;
    }
  }

  /** Push the air round a point, with a speed in pixels a second. */
  push(x: number, y: number, vx: number, vy: number, reach: number) {
    const fast = Math.hypot(vx, vy);
    const cap = Math.min(1, 1900 / (fast || 1));
    const [cw, ch] = [this.w / COLS, this.h / ROWS];
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const d = Math.hypot((i + 0.5) * cw - x, (j + 0.5) * ch - y) / reach;
        if (d > 2) continue;
        const g = Math.exp(-d * d * 2.2) * 0.5;
        const k = j * COLS + i;
        this.u[k] += (vx * cap - this.u[k]) * g;
        this.v[k] += (vy * cap - this.v[k]) * g;
      }
  }

  /** A front over the whole height, coming in from the left. */
  gust(strength: number) {
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < 9; i++) {
        const k = j * COLS + i;
        const push = strength * Math.sin(((i + 0.5) / 9) * Math.PI) ** 0.6;
        this.u[k] = Math.max(this.u[k], push * (0.8 + 0.2 * Math.sin(j * 0.9)));
      }
  }

  private read(f: Float32Array, x: number, y: number) {
    const gx = Math.min(COLS - 1.001, Math.max(0, x));
    const gy = Math.min(ROWS - 1.001, Math.max(0, y));
    const [i, j] = [Math.floor(gx), Math.floor(gy)];
    const [a, b] = [gx - i, gy - j];
    const k = j * COLS + i;
    return (
      (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + COLS] * (1 - a) + f[k + COLS + 1] * a) * b
    );
  }

  /** The strongest wind next to a cell: still air ahead of a front is carried by the front. */
  private carrier(i: number, j: number) {
    const { u, v } = this;
    let best = j * COLS + i;
    let most = u[best] ** 2 + v[best] ** 2;
    for (let b = Math.max(0, j - 1); b <= Math.min(ROWS - 1, j + 1); b++)
      for (let a = Math.max(0, i - 1); a <= Math.min(COLS - 1, i + 1); a++) {
        const k = b * COLS + a;
        const power = u[k] ** 2 + v[k] ** 2;
        if (power > most) [best, most] = [k, power];
      }
    return best;
  }

  /** Moves everything on by `dt` seconds. True while something still turns or sways. */
  step(dt: number) {
    this.time += dt;
    const { u, v, spareU, spareV, unit } = this;
    const [cw, ch] = [this.w / COLS, this.h / ROWS];
    const fade = Math.exp(-dt * 0.36);
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const k = j * COLS + i;
        const from = this.carrier(i, j);
        const x = i - (u[from] * dt) / cw;
        const y = j - (v[from] * dt) / ch;
        // Nothing blows in over the edge.
        const inside = x > -0.5 && x < COLS - 0.5 ? fade : 0;
        spareU[k] = this.read(u, x, y) * inside;
        spareV[k] = this.read(v, x, y) * inside;
      }
    [this.u, this.v, this.spareU, this.spareV] = [spareU, spareV, u, v];

    let busy = this.breeze > 0;
    const t = this.time;
    for (const s of this.spins) {
      const gx = s.x / cw - 0.5;
      const gy = s.y / ch - 0.5;
      const across = this.read(this.u, gx, gy);
      const down = this.read(this.v, gx, gy);
      // The quiet breeze: a slow patch that wanders over the field and keeps a few going.
      const patch = Math.sin(
        (s.x / this.w) * 5.2 - t * 0.42 + Math.sin(s.y / 160 + t * 0.13) * 1.3,
      );
      const soft = this.breeze * 230 * Math.max(0, patch - 0.45);
      const wind = Math.hypot(across, down) / unit + soft;

      // Big sheets turn slower, start later and run on for longer.
      const size = s.r / unit / 50;
      const wanted = Math.min(21, (wind * 0.024) / size ** 0.45);
      const pull = wanted > s.speed ? 3.4 / size ** 0.7 : 0.5 / size ** 0.4;
      s.speed += (wanted - s.speed) * (1 - Math.exp(-dt * pull));
      s.speed = Math.max(0, s.speed - 0.16 * dt);
      s.angle += s.speed * dt;

      const give = [0.085, 0.062, 0.04][s.wheel.depth] * unit;
      const goal = (across / unit + soft * 0.5) * give;
      const stiff = 6.4 / size ** 0.35;
      s.sway += ((goal - s.lean) * stiff * stiff - 2 * 0.16 * stiff * s.sway) * dt;
      s.lean += s.sway * dt;
      if (s.speed > 0.02 || Math.abs(s.sway) > 0.6) busy = true;
      else if (!this.breeze) s.speed = 0;
    }
    return busy;
  }

  get watts() {
    return this.spins.reduce((sum, s) => sum + watts(s.speed), 0);
  }
}
