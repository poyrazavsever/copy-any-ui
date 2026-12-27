/*
 * The water in the cup: a small fluid solved on the processor, so it needs no graphics chip.
 * Speed lives on a coarse grid, colour on one three times finer. Strong tea is a touch heavier
 * than water, so it falls from the leaves in threads and rolls along the bottom, as it does in
 * a real glass.
 */

export const FINE = 3;

export class Water {
  readonly w: number;
  readonly h: number;
  readonly fw: number;
  readonly fh: number;
  /** Tea in every fine cell, 1 is a cup that is ready. */
  tea: Float32Array;
  mean = 0;
  /** How lively the water is, in cells a second. */
  speed = 0;
  private u: Float32Array;
  private v: Float32Array;
  private u2: Float32Array;
  private v2: Float32Array;
  private p: Float32Array;
  private div: Float32Array;
  private next: Float32Array;
  private open: Uint8Array;
  private openFine: Uint8Array;
  private openCount: number;
  private weight: number;

  constructor(w: number, h: number, { round = false, weight = 0 } = {}) {
    this.w = w;
    this.h = h;
    this.fw = w * FINE;
    this.fh = h * FINE;
    this.weight = weight;
    const cells = w * h;
    const fine = this.fw * this.fh;
    this.u = new Float32Array(cells);
    this.v = new Float32Array(cells);
    this.u2 = new Float32Array(cells);
    this.v2 = new Float32Array(cells);
    this.p = new Float32Array(cells);
    this.div = new Float32Array(cells);
    this.tea = new Float32Array(fine);
    this.next = new Float32Array(fine);
    const mask = (mw: number, mh: number) => {
      const m = new Uint8Array(mw * mh);
      for (let y = 1; y < mh - 1; y++)
        for (let x = 1; x < mw - 1; x++) {
          const a = ((x + 0.5) / mw) * 2 - 1;
          const b = ((y + 0.5) / mh) * 2 - 1;
          m[y * mw + x] = !round || a * a + b * b < 0.99 ? 1 : 0;
        }
      return m;
    };
    this.open = mask(w, h);
    this.openFine = mask(this.fw, this.fh);
    this.openCount = this.openFine.reduce((n, o) => n + o, 0);
  }

  fill(amount: number) {
    this.tea.fill(amount);
    this.mean = amount;
  }

  still() {
    this.u.fill(0);
    this.v.fill(0);
    this.speed = 0;
  }

  /** Takes a share of the colour away, for fresh water and for turning the clock back. */
  thin(by: number) {
    for (let i = 0; i < this.tea.length; i++) this.tea[i] *= by;
    this.mean *= by;
  }

  /** The current at a place, in coarse cells. */
  flow(x: number, y: number): [number, number] {
    const i =
      Math.min(this.h - 1, Math.max(0, y | 0)) * this.w + Math.min(this.w - 1, Math.max(0, x | 0));
    return [this.u[i], this.v[i]];
  }

  push(x: number, y: number, dx: number, dy: number, reach: number) {
    const x0 = Math.max(1, Math.floor(x - reach * 2));
    const x1 = Math.min(this.w - 2, Math.ceil(x + reach * 2));
    const y0 = Math.max(1, Math.floor(y - reach * 2));
    const y1 = Math.min(this.h - 2, Math.ceil(y + reach * 2));
    for (let j = y0; j <= y1; j++)
      for (let i = x0; i <= x1; i++) {
        const k = Math.exp(-((i - x) ** 2 + (j - y) ** 2) / (reach * reach));
        this.u[j * this.w + i] += dx * k;
        this.v[j * this.w + i] += dy * k;
      }
  }

  /** Lets some tea out at a place (coarse cells). */
  bleed(x: number, y: number, amount: number, reach = 2.2) {
    const cx = x * FINE;
    const cy = y * FINE;
    const r = Math.ceil(reach * 2);
    for (let j = Math.max(1, (cy - r) | 0); j <= Math.min(this.fh - 2, cy + r); j++)
      for (let i = Math.max(1, (cx - r) | 0); i <= Math.min(this.fw - 2, cx + r); i++) {
        const at = j * this.fw + i;
        if (!this.openFine[at]) continue;
        this.tea[at] += amount * Math.exp(-((i - cx) ** 2 + (j - cy) ** 2) / (reach * reach));
      }
  }

  step(dt: number, evenOut: number) {
    const { w, h, u, v, open, tea, fw } = this;
    const calm = Math.exp(-dt * 0.55);
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!open[i]) {
          u[i] = 0;
          v[i] = 0;
          continue;
        }
        const f = (y * FINE + 1) * fw + x * FINE + 1;
        const heavy = tea[f] - this.mean;
        u[i] *= calm;
        v[i] = v[i] * calm + this.weight * Math.min(3, heavy) * dt;
      }
    this.project();
    this.carrySpeed(dt);
    this.carryTea(dt, evenOut);
  }

  /** Makes the current keep its volume: what flows into a cell flows out again. */
  private project() {
    const { w, h, u, v, p, div, open } = this;
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        div[i] = open[i] ? -0.5 * (u[i + 1] - u[i - 1] + v[i + w] - v[i - w]) : 0;
      }
    for (let k = 0; k < 14; k++)
      for (let y = 1; y < h - 1; y++)
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          if (!open[i]) continue;
          const c = p[i];
          const l = open[i - 1] ? p[i - 1] : c;
          const r = open[i + 1] ? p[i + 1] : c;
          const t = open[i - w] ? p[i - w] : c;
          const b = open[i + w] ? p[i + w] : c;
          p[i] = c + 1.6 * ((div[i] + l + r + t + b) / 4 - c);
        }
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!open[i]) continue;
        const c = p[i];
        u[i] -= 0.5 * ((open[i + 1] ? p[i + 1] : c) - (open[i - 1] ? p[i - 1] : c));
        v[i] -= 0.5 * ((open[i + w] ? p[i + w] : c) - (open[i - w] ? p[i - w] : c));
      }
  }

  private carrySpeed(dt: number) {
    const { w, h, u, v, u2, v2, open } = this;
    let most = 0;
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!open[i]) continue;
        const fx = Math.min(w - 1.501, Math.max(0.5, x - u[i] * dt));
        const fy = Math.min(h - 1.501, Math.max(0.5, y - v[i] * dt));
        const ix = fx | 0;
        const iy = fy | 0;
        const a = fx - ix;
        const b = fy - iy;
        const j = iy * w + ix;
        const [k1, k2, k3, k4] = [(1 - a) * (1 - b), a * (1 - b), (1 - a) * b, a * b];
        u2[i] = u[j] * k1 + u[j + 1] * k2 + u[j + w] * k3 + u[j + w + 1] * k4;
        v2[i] = v[j] * k1 + v[j + 1] * k2 + v[j + w] * k3 + v[j + w + 1] * k4;
        most = Math.max(most, Math.abs(u2[i]) + Math.abs(v2[i]));
      }
    this.u = u2;
    this.v = v2;
    this.u2 = u;
    this.v2 = v;
    this.speed = most;
  }

  /** Moves the colour. Four by four neighbours and a clamp, so that the threads stay thin. */
  private carryTea(dt: number, evenOut: number) {
    const { w, fw, fh, u, v, tea, next, openFine, mean } = this;
    const mix = Math.min(1, evenOut * dt);
    const move = dt * FINE;
    let sum = 0;
    for (let y = 1; y < fh - 1; y++) {
      const gy = Math.max(0, (y + 0.5) / FINE - 0.5);
      const iy = Math.min(this.h - 2, gy | 0);
      const b = gy - iy;
      for (let x = 1; x < fw - 1; x++) {
        const at = y * fw + x;
        if (!openFine[at]) continue;
        const gx = Math.max(0, (x + 0.5) / FINE - 0.5);
        const ix = Math.min(w - 2, gx | 0);
        const a = gx - ix;
        const j = iy * w + ix;
        const k1 = (1 - a) * (1 - b);
        const k2 = a * (1 - b);
        const k3 = (1 - a) * b;
        const k4 = a * b;
        const du = (u[j] * k1 + u[j + 1] * k2 + u[j + w] * k3 + u[j + w + 1] * k4) * move;
        const dv = (v[j] * k1 + v[j + 1] * k2 + v[j + w] * k3 + v[j + w + 1] * k4) * move;
        let value = tea[at];
        if (du * du + dv * dv > 1e-5) {
          const sx = Math.min(fw - 3.01, Math.max(1.01, x - du));
          const sy = Math.min(fh - 3.01, Math.max(1.01, y - dv));
          const cx = sx | 0;
          const cy = sy | 0;
          const s = sx - cx;
          const t = sy - cy;
          const x0 = s * (-0.5 + s * (1 - 0.5 * s));
          const x1 = 1 + s * s * (1.5 * s - 2.5);
          const x2 = s * (0.5 + s * (2 - 1.5 * s));
          const x3 = s * s * (0.5 * s - 0.5);
          const o = cy * fw + cx;
          const n = o - fw;
          const q = o + fw;
          const r = q + fw;
          const m1 = tea[n - 1] * x0 + tea[n] * x1 + tea[n + 1] * x2 + tea[n + 2] * x3;
          const m2 = tea[o - 1] * x0 + tea[o] * x1 + tea[o + 1] * x2 + tea[o + 2] * x3;
          const m3 = tea[q - 1] * x0 + tea[q] * x1 + tea[q + 1] * x2 + tea[q + 2] * x3;
          const m4 = tea[r - 1] * x0 + tea[r] * x1 + tea[r + 1] * x2 + tea[r + 2] * x3;
          value =
            m1 * (t * (-0.5 + t * (1 - 0.5 * t))) +
            m2 * (1 + t * t * (1.5 * t - 2.5)) +
            m3 * (t * (0.5 + t * (2 - 1.5 * t))) +
            m4 * (t * t * (0.5 * t - 0.5));
          const low = Math.min(tea[o], tea[o + 1], tea[q], tea[q + 1]);
          const high = Math.max(tea[o], tea[o + 1], tea[q], tea[q + 1]);
          value = Math.max(low, Math.min(high, value));
        }
        value += (mean - value) * mix;
        next[at] = value;
        sum += value;
      }
    }
    this.tea = next;
    this.next = tea;
    this.mean = sum / this.openCount;
  }
}
