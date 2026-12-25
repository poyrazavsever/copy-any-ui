/*
 * How the dough moves. A coarse net lies over the page; every knot knows how far it has been pulled
 * (x, y) and how flat it has been pressed. Pulled dough wobbles back, pressed dough takes its time
 * and rises a little higher than before.
 */

export const KNOT = 11;

export class Dough {
  w: number;
  h: number;
  /** x, y, flat, unused: straight into a texture. */
  now: Float32Array;
  private speed: Float32Array;
  private asked: Float32Array;

  constructor(width: number, height: number) {
    this.w = Math.ceil(width / KNOT) + 2;
    this.h = Math.ceil(height / KNOT) + 2;
    this.now = new Float32Array(this.w * this.h * 4);
    this.speed = new Float32Array(this.w * this.h * 3);
    this.asked = new Float32Array(this.w * this.h);
  }

  private near(
    x: number,
    y: number,
    r: number,
    each: (i: number, weight: number, kx: number, ky: number) => void,
  ) {
    const [x0, x1] = [
      Math.max(0, Math.floor((x - r) / KNOT)),
      Math.min(this.w - 1, Math.ceil((x + r) / KNOT)),
    ];
    const [y0, y1] = [
      Math.max(0, Math.floor((y - r) / KNOT)),
      Math.min(this.h - 1, Math.ceil((y + r) / KNOT)),
    ];
    for (let j = y0; j <= y1; j++)
      for (let i = x0; i <= x1; i++) {
        const d = ((i * KNOT - x) ** 2 + (j * KNOT - y) ** 2) / (r * r);
        if (d < 1) each(j * this.w + i, (1 - d) ** 2, i * KNOT, j * KNOT);
      }
  }

  /** Asks for a dent; holds for one step. */
  press(x: number, y: number, r: number, depth: number) {
    this.near(x, y, r, (i, weight) => {
      this.asked[i] = Math.max(this.asked[i], Math.min(1, weight * 1.5) * depth);
    });
  }

  /** Holds the dough around a point at a distance from where it belongs. */
  pull(x: number, y: number, r: number, gx: number, gy: number) {
    this.near(x, y, r, (i, weight) => {
      const by = weight * 0.45;
      this.now[i * 4] += (gx * weight - this.now[i * 4]) * by;
      this.now[i * 4 + 1] += (gy * weight - this.now[i * 4 + 1]) * by;
      this.speed[i * 3] *= 1 - by;
      this.speed[i * 3 + 1] *= 1 - by;
    });
  }

  /** The pin: a bar from (ax, ay) to (bx, by) that has just moved by (mx, my). */
  roll(ax: number, ay: number, bx: number, by: number, r: number, mx: number, my: number) {
    const [ux, uy] = [bx - ax, by - ay];
    const len = ux * ux + uy * uy;
    const x0 = Math.max(0, Math.floor((Math.min(ax, bx) - r) / KNOT));
    const x1 = Math.min(this.w - 1, Math.ceil((Math.max(ax, bx) + r) / KNOT));
    const y0 = Math.max(0, Math.floor((Math.min(ay, by) - r) / KNOT));
    const y1 = Math.min(this.h - 1, Math.ceil((Math.max(ay, by) + r) / KNOT));
    for (let j = y0; j <= y1; j++)
      for (let i = x0; i <= x1; i++) {
        const [px, py] = [i * KNOT - ax, j * KNOT - ay];
        const t = Math.max(0, Math.min(1, (px * ux + py * uy) / len));
        const d = Math.hypot(px - ux * t, py - uy * t) / r;
        if (d >= 1) continue;
        const n = j * this.w + i;
        const weight = (1 - d * d) ** 2;
        this.asked[n] = Math.max(this.asked[n], Math.min(1, weight * 2.2));
        this.speed[n * 3] += mx * weight * 2.1;
        this.speed[n * 3 + 1] += my * weight * 2.1;
      }
  }

  /** Everything flat, for the first rise. */
  flatten(how: (x: number) => number) {
    for (let i = 0; i < this.w * this.h; i++) this.now[i * 4 + 2] = how((i % this.w) * KNOT);
  }

  at(x: number, y: number) {
    const i = Math.max(0, Math.min(this.w - 1, Math.round(x / KNOT)));
    const j = Math.max(0, Math.min(this.h - 1, Math.round(y / KNOT)));
    const n = (j * this.w + i) * 4;
    return [this.now[n], this.now[n + 1], this.now[n + 2]];
  }

  /** One small step of time. Returns how much is still going on. */
  step(dt: number) {
    const { w, h, now, speed, asked } = this;
    let most = 0;
    for (let j = 1; j < h - 1; j++)
      for (let i = 1; i < w - 1; i++) {
        const n = j * w + i;
        const p = n * 4;
        const q = n * 3;
        for (let k = 0; k < 2; k++) {
          const v = now[p + k];
          const round =
            now[p + k - 4] + now[p + k + 4] + now[p + k - w * 4] + now[p + k + w * 4] - 4 * v;
          speed[q + k] += (round * 260 - v * 62 - speed[q + k] * 6.2) * dt;
        }
        const f = now[p + 2];
        const round = now[p - 2] + now[p + 6] + now[p + 2 - w * 4] + now[p + 2 + w * 4] - 4 * f;
        if (asked[n] > f) {
          now[p + 2] += (asked[n] - f) * (1 - Math.exp(-dt * 16));
          speed[q + 2] = 0;
        } else speed[q + 2] += (round * 14 - f * 3.5 - speed[q + 2] * 2.3) * dt;
      }
    for (let n = 0; n < w * h; n++) {
      const p = n * 4;
      const q = n * 3;
      const i = n % w;
      // The rim of the net is nailed to the table.
      if (n < w || n >= w * (h - 1) || i === 0 || i === w - 1) {
        speed[q] = speed[q + 1] = speed[q + 2] = 0;
        now[p] = now[p + 1] = now[p + 2] = 0;
      }
      now[p] += speed[q] * dt;
      now[p + 1] += speed[q + 1] * dt;
      now[p + 2] += speed[q + 2] * dt;
      most = Math.max(
        most,
        Math.abs(now[p]) * 0.04,
        Math.abs(now[p + 1]) * 0.04,
        Math.abs(now[p + 2]),
        Math.abs(speed[q + 2]),
      );
      asked[n] = 0;
    }
    return most;
  }

  rest() {
    this.now.fill(0);
    this.speed.fill(0);
  }
}
