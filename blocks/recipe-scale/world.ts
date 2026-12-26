import { amount, type Key, keys } from "./recipe";

/** All sizes are in the units of the drawing (900 by 640). */
export const PIVOT = { x: 450, y: 92 };
export const ARM = 292;
export const DROP = 398;
const W = 142;
const DEEP = 34;
const G = 2300;

type Shape = { r: number; upright?: boolean; back?: boolean };
export const shapes: Record<Key, Shape> = {
  tomatoes: { r: 31 },
  bread: { r: 36 },
  stock: { r: 40, upright: true, back: true },
  oil: { r: 23, upright: true, back: true },
  garlic: { r: 14 },
  basil: { r: 22, upright: true },
  eggs: { r: 19 },
  salt: { r: 19, upright: true },
};
// Heavy and tall things take the edge of the pan, the rest rolls to the middle.
const lane: Record<Key, number> = {
  tomatoes: 6,
  bread: 58,
  stock: -86,
  oil: 104,
  garlic: 40,
  basil: -8,
  eggs: -30,
  salt: 76,
};

export type Body = {
  id: string;
  key: Key;
  x: number;
  y: number;
  px: number;
  py: number;
  a: number;
  r: number;
  grams: number;
  landed: boolean;
  /** Seconds to wait before it falls. */
  wait: number;
  /** Seconds since it was taken away, or -1. */
  gone: number;
  still: number;
};

export const brass = [2000, 1000, 500, 200, 200, 100, 50, 20, 20, 10, 5, 2, 2, 1];
export const sizes: Record<number, [w: number, h: number]> = {
  2000: [84, 98],
  1000: [70, 82],
  500: [56, 66],
  200: [45, 52],
  100: [32, 36],
  50: [27, 30],
  20: [25, 28],
  10: [21, 23],
  5: [18, 20],
  2: [15, 17],
  1: [13, 14],
};
export type Weight = {
  on: boolean;
  landed: boolean;
  x: number;
  y: number;
  /** Where it stands in the depth of the pan. */
  base: number;
  v: number;
  wait: number;
};

const bowl = (x: number) => DEEP * (1 - (x / (W + 6)) ** 2);

export class World {
  bodies: Body[] = [];
  weights: Weight[] = brass.map(() => ({
    on: false,
    landed: false,
    x: 0,
    y: -420,
    base: 0,
    v: 0,
    wait: 0,
  }));
  tilt = 0;
  spin = 0;
  sway = [0, 0];
  swing = [0, 0];
  /** Extra load of a finger on each pan. */
  push = [0, 0];
  quiet = 0;
  /** Seconds since something last changed. The longer ago, the calmer the pile. */
  private age = 0;
  private due = -1;
  private count = 0;

  /** Brings the left pan in line with the list. Answers true when bodies came or went. */
  set(list: ReadonlySet<Key>, guests: number) {
    let queue = 0;
    let changed = false;
    for (const key of keys) {
      const want = amount(key, guests, "metric");
      const here = this.bodies.filter((b) => b.key === key && b.gone < 0);
      const n = list.has(key) ? want.pieces : 0;
      while (here.length > n) {
        const b = here.pop();
        if (b) b.gone = 0;
        changed = true;
      }
      while (here.length < n) {
        const k = this.count++;
        const side = ((k * 37 + 5) % 23) - 11;
        const x = lane[key] + side * (key === "tomatoes" ? 8 : shapes[key].upright ? 0.5 : 4);
        const b: Body = {
          id: `${key}-${k}`,
          key,
          x,
          y: -400 - queue * 8,
          px: 0,
          py: 0,
          a: shapes[key].upright ? 0 : side * 6,
          r: shapes[key].r,
          grams: 0,
          landed: false,
          wait: queue++ * 0.085,
          gone: -1,
          still: 0,
        };
        b.px = b.x;
        b.py = b.y;
        this.bodies.push(b);
        here.push(b);
        changed = true;
      }
      // Whole grams per piece; the first piece carries what is left over.
      const each = Math.floor(want.grams / Math.max(1, want.pieces));
      here.forEach((b, i) => {
        b.grams = i ? each : want.grams - each * (want.pieces - 1);
      });
    }
    // Whatever lay on something that is gone has to fall again.
    for (const b of this.bodies) b.still = 0;
    this.due = 0.32;
    this.quiet = 0;
    this.age = 0;
    return changed;
  }

  get left() {
    return this.bodies.reduce((n, b) => n + (b.landed && b.gone < 0 ? b.grams : 0), 0);
  }
  get right() {
    return this.weights.reduce((n, w, i) => n + (w.on && w.landed ? brass[i] : 0), 0);
  }
  get target() {
    return this.bodies.reduce((n, b) => n + (b.gone < 0 ? b.grams : 0), 0);
  }

  /** Puts on the fewest weights that make the sum. */
  private answer() {
    let rest = this.target;
    let queue = 0;
    brass.forEach((g, i) => {
      const w = this.weights[i];
      const need = g <= rest;
      if (need) rest -= g;
      if (need === w.on) return;
      w.on = need;
      w.landed = false;
      w.v = 0;
      w.wait = queue++ * 0.1;
      if (need) w.y = -420;
    });
    this.row(true);
  }

  /** Places in the pan: one centred row, or two when the row would not fit. */
  private row(jump: boolean, dt = 0) {
    const all = brass.map((g, i) => ({ i, g })).filter((o) => this.weights[o.i].on);
    const wide = (set: typeof all) => set.reduce((n, o) => n + sizes[o.g][0] + 4, -4);
    const rows =
      wide(all) <= 270 ? [all] : [all.filter((o) => o.g >= 200), all.filter((o) => o.g < 200)];
    rows.forEach((set, front) => {
      let x = -wide(set) / 2;
      for (const o of set) {
        const w = this.weights[o.i];
        const to = x + sizes[o.g][0] / 2;
        const down = rows.length === 1 ? 8 : front ? 13 : 4;
        const k = jump && w.y <= -420 ? 1 : 1 - Math.exp(-dt * 12);
        w.x += (to - w.x) * k;
        w.base += (down - w.base) * k;
        x += sizes[o.g][0] + 4;
      }
    });
  }

  step(dt: number) {
    if (this.push[0] || this.push[1]) this.age = Math.min(this.age, 3);
    this.age += dt;
    const calm = Math.max(0, this.age - 3) * 0.12;
    const L = this.left + this.push[0];
    const R = this.right + this.push[1];
    // A balance with a low centre of mass: load tips it, its own weight brings it back.
    const pull = (R - L) / (L + R + 500);
    this.spin += (pull * 74 - Math.sin(this.tilt) * 30 - this.spin * 2.1) * dt;
    const before = this.spin;
    this.tilt += this.spin * dt;
    const stop = 0.155;
    if (Math.abs(this.tilt) > stop) {
      this.tilt = Math.sign(this.tilt) * stop;
      if (this.spin * this.tilt > 0) this.spin *= -0.28;
    }
    for (const i of [0, 1]) {
      this.swing[i] += (-this.sway[i] * 46 - this.swing[i] * 2.4 + this.spin * 0.9) * dt;
      this.sway[i] += this.swing[i] * dt;
    }
    // Pan going down lightens what lies in it. The left pan goes down as the tilt turns negative.
    const lift = Math.max(-0.7 * G, Math.min(0.7 * G, ((this.spin - before) / dt) * ARM));

    let falling = false;
    const live: Body[] = [];
    for (const b of this.bodies) {
      if (b.gone >= 0) {
        b.gone += dt;
        continue;
      }
      if (b.wait > 0) {
        b.wait -= dt;
        falling = true;
        continue;
      }
      live.push(b);
      const vx = (b.x - b.px) * Math.max(0, 0.985 - calm);
      const vy = Math.min(16, (b.y - b.py) * Math.max(0, 0.997 - calm));
      b.px = b.x;
      b.py = b.y;
      if (b.still < 0.5) {
        b.x += vx;
        b.y += vy + (G + (b.landed ? lift : 0)) * dt * dt;
      }
    }
    for (let k = 0; k < 7; k++) {
      for (let i = 0; i < live.length; i++) {
        const a = live[i];
        for (let j = i + 1; j < live.length; j++) {
          const b = live[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const min = a.r + b.r;
          const d2 = dx * dx + dy * dy;
          if (d2 >= min * min || d2 === 0) continue;
          const d = Math.sqrt(d2);
          const push = ((min - d) / d) * 0.5;
          const wa = (2 * b.r) / min;
          a.x -= dx * push * wa;
          a.y -= dy * push * wa;
          b.x += dx * push * (2 - wa);
          b.y += dy * push * (2 - wa);
          if (min - d > 0.6) {
            a.still = 0;
            b.still = 0;
          }
          if (a.landed || b.landed) {
            a.landed = true;
            b.landed = true;
          }
        }
      }
      for (const b of live) {
        const wall = W - b.r * 0.74;
        if (Math.abs(b.x) > wall) b.x = Math.sign(b.x) * wall;
        const floor = bowl(b.x) - b.r;
        if (b.y > floor) {
          b.y = floor;
          b.landed = true;
          // Lying on metal: rub away most of the slide.
          b.px += (b.x - b.px) * 0.05;
        }
      }
    }
    for (const b of live) {
      const move = Math.hypot(b.x - b.px, b.y - b.py);
      if (b.landed && !shapes[b.key].upright) b.a += (((b.x - b.px) / b.r) * 180) / Math.PI;
      if (b.landed && move < 0.03) b.still += dt;
      else if (move > 0.35) b.still = 0;
      if (!b.landed || b.still < 0.5) falling = true;
    }

    for (const w of this.weights) {
      if (w.wait > 0) {
        w.wait -= dt;
        falling = true;
      } else if (w.on && !w.landed) {
        falling = true;
        w.v += G * dt;
        w.y += w.v * dt;
        if (w.y >= 0) {
          w.y = 0;
          w.landed = true;
        }
      } else if (!w.on && w.y > -420) {
        falling = true;
        w.v -= 2600 * dt;
        w.y = Math.max(-420, w.y + w.v * dt);
      }
    }
    this.row(false, dt);
    if (this.due >= 0 && live.every((b) => b.landed) && !this.bodies.some((b) => b.wait > 0)) {
      this.due -= dt;
      falling = true;
      if (this.due < 0) this.answer();
    }
    const moving =
      falling ||
      Math.abs(this.spin) > 0.0012 ||
      Math.abs(this.swing[0]) > 0.004 ||
      this.push[0] !== 0 ||
      this.push[1] !== 0;
    if (this.age > 7) {
      // Level to the hair, and asleep.
      this.tilt = 0;
      this.spin = 0;
      this.quiet = 1;
    } else this.quiet = moving ? 0 : this.quiet + dt;
  }

  /** Runs until everything lies still. Used for the first frame and for reduced motion. */
  settle() {
    for (let i = 0; i < 1000 && this.quiet < 0.2; i++) this.step(1 / 120);
    for (const b of this.bodies) b.still = 1;
    this.tilt = 0;
    this.spin = 0;
    this.sway = [0, 0];
    this.swing = [0, 0];
  }

  /** Forgets what has left the picture. */
  sweep() {
    const n = this.bodies.length;
    this.bodies = this.bodies.filter((b) => b.gone < 0.4);
    return this.bodies.length !== n;
  }
}

export const panAt = (side: -1 | 1, tilt: number) => ({
  x: PIVOT.x + side * ARM * Math.cos(tilt),
  y: PIVOT.y + side * ARM * Math.sin(tilt),
});
