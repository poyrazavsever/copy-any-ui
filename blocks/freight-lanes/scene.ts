import { type Arm, LANES, type Level, laneFor, type Pt, STEP } from "./roads";

type Track = { x: Float32Array; y: Float32Array; k: Float32Array; tint: Uint8Array; n: number };
type Car = { lane: number; at: number; speed: number; truck: boolean; shade: number };
type Mine = { at: number };
export type Palette = { accent: string; ground: string };

const TILT = 0.84;
const TINTS = 6;
const FADES = 6;
const TAIL = 45;
// The sun has just come up behind the right shoulder: every shadow runs long, down and to the left.
const SUN = [-1, 0.5];

/** Same sequence every time, so the wood never moves between two visits. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const rgb = (hex: string) => {
  const h = hex.replace("#", "");
  const v = Number.parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return `${(v >> 16) & 255},${(v >> 8) & 255},${v & 255}`;
};

function traffic(): Car[] {
  const rand = seeded(77);
  return LANES.flatMap((l, lane) => {
    const kind = lane % 4;
    const count = kind < 2 ? 11 : kind === 2 ? 6 : 8;
    const gap = (l.pts.length * STEP) / count;
    return Array.from({ length: count }, (_, i) => ({
      lane,
      at: i * gap + rand() * gap * 0.6,
      speed: [122, 96, 84, 80][kind],
      truck: kind !== 0 && rand() > 0.62,
      shade: rand(),
    }));
  });
}

export class Scene {
  private ctx: CanvasRenderingContext2D;
  private layers: HTMLCanvasElement[] = [];
  private tracks: Track[] = [];
  private cars = traffic();
  private mine: Mine[] = [];
  private lane = -1;
  private shown = 0;
  private enter = 0;
  private leave = 0;
  private rest = 0;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private s = 1;
  private cx = 0;
  private cy = 0;
  private spin = 0;
  private beam: HTMLCanvasElement;
  private accent: string;
  onConvoyGone?: () => void;
  private convoy = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private colors: Palette,
  ) {
    this.ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
    this.accent = rgb(colors.accent);
    this.beam = document.createElement("canvas");
    this.beam.width = 128;
    this.beam.height = 64;
    const b = this.beam.getContext("2d") as CanvasRenderingContext2D;
    b.filter = "blur(5px)";
    const g = b.createLinearGradient(0, 0, 120, 0);
    g.addColorStop(0, "rgba(255,240,208,.75)");
    g.addColorStop(0.3, "rgba(255,236,200,.28)");
    g.addColorStop(1, "rgba(255,236,200,0)");
    b.fillStyle = g;
    b.beginPath();
    b.moveTo(4, 27);
    b.lineTo(120, 6);
    b.lineTo(120, 58);
    b.lineTo(4, 37);
    b.fill();
  }

  /** World to screen: turned, tipped back a little and seen from a drone. */
  private to([x, y]: Pt): [number, number, number] {
    const c = Math.cos(this.spin);
    const n = Math.sin(this.spin);
    const X = x * c - y * n;
    const Y = x * n + y * c;
    const k = 1 / (1 + Math.max(-900, Y) * 0.00038);
    return [this.cx + X * this.s * k, this.cy - Y * this.s * k * TILT, k * this.s];
  }

  resize(w: number, h: number, ratio: number) {
    this.w = w;
    this.h = h;
    this.dpr = Math.min(ratio, 2, Math.sqrt(4_600_000 / (w * h)));
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    // The whole swirl fits, whatever shape the picture has.
    this.s = Math.max(Math.min(w, h * 1.12) / (w < 640 ? 1130 : 1010), 0.3);
    this.cx = w * 0.5;
    this.cy = h * 0.535;
    this.spin = 0.5;
    this.tracks = LANES.map((l) => {
      const n = l.pts.length;
      const t = {
        x: new Float32Array(n),
        y: new Float32Array(n),
        k: new Float32Array(n),
        tint: new Uint8Array(n),
        n,
      };
      l.pts.forEach((p, i) => {
        [t.x[i], t.y[i], t.k[i]] = this.to(p);
      });
      for (let i = 0; i < n; i++) {
        const a = Math.max(0, i - 1);
        const b = Math.min(n - 1, i + 1);
        const dx = t.x[b] - t.x[a];
        const dy = t.y[b] - t.y[a];
        const d = dy / (Math.hypot(dx, dy) || 1);
        // Coming towards you: white lamps. Driving away: red ones. On the bends one turns into the other.
        const mix = Math.min(1, Math.max(0, d * 1.1 + 0.5));
        t.tint[i] = Math.round(mix * mix * (3 - 2 * mix) * (TINTS - 1));
      }
      return t;
    });
    this.paint();
    this.window();
  }

  private window() {
    if (this.lane < 0) return;
    const t = this.tracks[this.lane];
    const seen = (i: number) =>
      t.x[i] > -70 && t.x[i] < this.w + 70 && t.y[i] > -70 && t.y[i] < this.h + 70;
    let a = 0;
    while (a < t.n - 1 && !seen(a)) a++;
    let b = t.n - 1;
    while (b > a && !seen(b)) b--;
    this.enter = a * STEP;
    this.leave = b * STEP;
  }

  route(from: Arm, to: Arm, still = false) {
    this.lane = laneFor(from, to);
    this.window();
    this.convoy = false;
    this.shown = still ? 1 : 0;
    this.rest = 0;
    this.mine = [{ at: still ? this.enter + (this.leave - this.enter) * 0.56 : this.enter - 60 }];
  }

  send(still = false) {
    this.convoy = true;
    const lead = still ? this.enter + (this.leave - this.enter) * 0.7 : this.enter;
    this.mine = [0, 1, 2, 3, 4, 5].map((i) => ({ at: lead - i * 62 }));
  }

  step(dt: number) {
    for (const c of this.cars) {
      c.at += c.speed * dt;
      const end = this.tracks[c.lane].n * STEP;
      if (c.at > end) c.at -= end;
    }
    this.shown += (1 - this.shown) * Math.min(1, dt * 2.6);
    if (this.shown > 0.995) this.shown = 1;
    for (const m of this.mine) m.at += dt * (this.convoy ? 300 : 210);
    const last = this.mine[this.mine.length - 1];
    if (last && last.at > this.leave + 130) {
      this.rest += dt;
      if (this.convoy) {
        this.convoy = false;
        this.onConvoyGone?.();
      }
      if (this.rest > 1) {
        this.rest = 0;
        this.mine = [{ at: this.enter - 60 }];
      }
    }
  }

  draw() {
    const { ctx: c } = this;
    c.setTransform(1, 0, 0, 1, 0, 0);
    for (const level of [0, 1, 2] as Level[]) {
      c.globalCompositeOperation = "source-over";
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(this.layers[level], 0, 0);
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.glow(level);
      this.trails(level);
      this.bodies(level);
    }
  }

  private glow(level: Level) {
    if (this.lane < 0) return;
    const { ctx: c } = this;
    const t = this.tracks[this.lane];
    const lv = LANES[this.lane].level;
    const a = Math.floor(this.enter / STEP);
    const b = Math.min(t.n - 1, Math.floor(a + ((this.leave - this.enter) / STEP) * this.shown));
    c.beginPath();
    let pen = false;
    for (let i = a; i <= b; i++) {
      if (lv[i] !== level) {
        pen = false;
        continue;
      }
      if (pen) c.lineTo(t.x[i], t.y[i]);
      else c.moveTo(t.x[Math.max(a, i - 1)], t.y[Math.max(a, i - 1)]);
      pen = true;
    }
    c.lineCap = "butt";
    c.lineJoin = "round";
    for (const [w, o] of [
      [26, 0.12],
      [15, 0.24],
      [5, 1],
    ]) {
      c.lineWidth = w * this.s;
      c.strokeStyle = `rgba(${this.accent},${o})`;
      c.stroke();
    }
  }

  private trails(level: Level) {
    const { ctx: c } = this;
    const bins: Path2D[] = Array.from({ length: TINTS * FADES }, () => new Path2D());
    const used = new Uint8Array(TINTS * FADES);
    for (const v of this.cars) {
      const t = this.tracks[v.lane];
      const lv = LANES[v.lane].level;
      const head = Math.min(t.n - 1, Math.floor(v.at / STEP));
      if (
        t.x[head] < -260 ||
        t.x[head] > this.w + 260 ||
        t.y[head] < -260 ||
        t.y[head] > this.h + 260
      )
        continue;
      for (let i = 0; i < TAIL; i += 3) {
        const p = head - i;
        const q = p - 3;
        if (q < 0) break;
        if (lv[p] !== level) continue;
        const bin = t.tint[p] * FADES + Math.min(FADES - 1, Math.floor((i / TAIL) * FADES));
        bins[bin].moveTo(t.x[p], t.y[p]);
        bins[bin].lineTo(t.x[q], t.y[q]);
        used[bin] = 1;
      }
    }
    c.lineCap = "butt";
    for (let tint = 0; tint < TINTS; tint++) {
      const m = tint / (TINTS - 1);
      const color = `${Math.round(214 + 41 * m)},${Math.round(82 + 168 * m)},${Math.round(70 + 158 * m)}`;
      for (let f = 0; f < FADES; f++) {
        const i = tint * FADES + f;
        if (!used[i]) continue;
        const o = (1 - f / FADES) ** 1.7;
        c.strokeStyle = `rgba(${color},${(o * 0.16).toFixed(3)})`;
        c.lineWidth = 10 * this.s;
        c.stroke(bins[i]);
        c.strokeStyle = `rgba(${color},${(o * 0.62).toFixed(3)})`;
        c.lineWidth = 2.1 * this.s;
        c.stroke(bins[i]);
      }
    }
  }

  /** A box lying on the road between two places on the lane. */
  private box(t: Track, from: number, to: number, half: number, fill: string) {
    const { ctx: c } = this;
    const a = Math.max(0, Math.min(t.n - 1, from / STEP));
    const b = Math.max(0, Math.min(t.n - 1, to / STEP));
    const ia = Math.floor(a);
    const ib = Math.floor(b);
    const ja = Math.min(t.n - 1, ia + 1);
    const jb = Math.min(t.n - 1, ib + 1);
    const ax = t.x[ia] + (t.x[ja] - t.x[ia]) * (a - ia);
    const ay = t.y[ia] + (t.y[ja] - t.y[ia]) * (a - ia);
    const bx = t.x[ib] + (t.x[jb] - t.x[ib]) * (b - ib);
    const by = t.y[ib] + (t.y[jb] - t.y[ib]) * (b - ib);
    const angle = Math.atan2(by - ay, bx - ax);
    const len = Math.hypot(bx - ax, by - ay);
    const h = half * t.k[ib];
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    // Its long shadow first.
    c.save();
    c.translate(ax + SUN[0] * h * 1.7, ay + SUN[1] * h * 1.7);
    c.rotate(angle);
    c.fillStyle = "rgba(38,52,58,.3)";
    c.fillRect(0, -h, len, h * 2);
    c.restore();
    c.translate(ax, ay);
    c.rotate(angle);
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(0, -h, len, h * 2, Math.min(h * 0.45, 3));
    c.fill();
    return { len, h };
  }

  private bodies(level: Level) {
    const { ctx: c } = this;
    const at = (lane: number, pos: number) =>
      LANES[lane].level[Math.max(0, Math.min(LANES[lane].pts.length - 1, Math.floor(pos / STEP)))];
    const lamp = (len: number, h: number, size: number, o: number) => {
      c.globalAlpha = o;
      c.drawImage(this.beam, len - 2, -size * 0.25, size, size * 0.5);
      c.globalAlpha = 1;
      c.fillStyle = "#fffbe8";
      c.fillRect(len - 1.4, -h * 0.85, 1.8, h * 0.5);
      c.fillRect(len - 1.4, h * 0.35, 1.8, h * 0.5);
    };
    const rear = (h: number) => {
      c.fillStyle = "#c9301d";
      c.fillRect(-0.6, -h * 0.9, 1.8, h * 0.45);
      c.fillRect(-0.6, h * 0.45, 1.8, h * 0.45);
    };
    for (const v of this.cars) {
      if (at(v.lane, v.at) !== level) continue;
      const t = this.tracks[v.lane];
      const i = Math.min(t.n - 1, Math.floor(v.at / STEP));
      if (t.x[i] < -50 || t.x[i] > this.w + 50 || t.y[i] < -50 || t.y[i] > this.h + 50) continue;
      const g = v.shade > 0.45 ? Math.round(196 + v.shade * 44) : Math.round(58 + v.shade * 90);
      if (v.truck) {
        const tail = this.box(
          t,
          v.at - 40,
          v.at - 10,
          4.6,
          `rgb(${214 + v.shade * 30},${216 + v.shade * 28},${208 + v.shade * 30})`,
        );
        c.fillStyle = "rgba(255,255,255,.5)";
        c.fillRect(2, -tail.h, tail.len - 4, tail.h * 0.7);
        rear(tail.h);
        const cab = this.box(t, v.at - 9, v.at, 4.2, `rgb(${g},${g + 4},${g + 6})`);
        lamp(cab.len, cab.h, 74 * t.k[i], 0.5);
      } else {
        const car = this.box(t, v.at - 13, v.at, 3.1, `rgb(${g},${g + 5},${g + 10})`);
        c.fillStyle = "rgba(38,50,56,.8)";
        c.fillRect(car.len * 0.28, -car.h * 0.75, car.len * 0.4, car.h * 1.5);
        rear(car.h);
        lamp(car.len, car.h, 60 * t.k[i], 0.42);
      }
    }
    if (this.lane >= 0) {
      const t = this.tracks[this.lane];
      for (const m of this.mine) {
        if (m.at < 60 || at(this.lane, m.at) !== level) continue;
        const i = Math.max(0, Math.min(t.n - 1, Math.floor(m.at / STEP)));
        // A pale rim lifts your truck off its own red line.
        this.box(t, m.at - 58.5, m.at + 2, 9.4, "#fffaf0");
        const tail = this.box(t, m.at - 56, m.at - 14, 7.2, `rgb(${this.accent})`);
        c.fillStyle = "rgba(255,255,255,.24)";
        c.fillRect(2, -tail.h, tail.len - 4, tail.h * 0.62);
        rear(tail.h);
        const cab = this.box(t, m.at - 12.5, m.at, 6, "#fffaf2");
        c.fillStyle = "#28343a";
        c.fillRect(cab.len * 0.62, -cab.h * 0.75, cab.len * 0.2, cab.h * 1.5);
        lamp(cab.len, cab.h, 150 * t.k[i], m === this.mine[0] ? 0.9 : 0.2);
      }
    }
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  // ---- the part that never moves, painted once per size ----

  private strip(c: CanvasRenderingContext2D, pts: Pt[], side: number, half: number) {
    const L: number[][] = [];
    const R: number[][] = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(pts.length - 1, i + 1)];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = (b[1] - a[1]) / d;
      const ny = -(b[0] - a[0]) / d;
      L.push(this.to([p[0] + nx * (side - half), p[1] + ny * (side - half)]));
      R.push(this.to([p[0] + nx * (side + half), p[1] + ny * (side + half)]));
    });
    c.beginPath();
    for (const [i, p] of [...L, ...R.reverse()].entries())
      i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]);
    c.closePath();
  }

  private dashes(c: CanvasRenderingContext2D, pts: Pt[], side: number, on: number, off: number) {
    for (let i = 0; i + on < pts.length; i += on + off) {
      this.strip(c, pts.slice(i, i + on + 1), side, 0.55);
      c.fill();
    }
  }

  private paint() {
    this.layers = [0, 1, 2].map(() => {
      const l = document.createElement("canvas");
      l.width = this.canvas.width;
      l.height = this.canvas.height;
      return l;
    });
    const [g, m, t] = this.layers.map((l) => {
      const c = l.getContext("2d") as CanvasRenderingContext2D;
      c.scale(this.dpr, this.dpr);
      return c;
    });
    const line = (n: number) => LANES[n].pts;
    const ROAD = "#8f9896";
    const PAINT = "rgba(250,250,240,.78)";
    const slips = LANES.flatMap((l, i) => {
      if (i % 4 < 2) return [];
      const a = l.pts.findIndex((p, j) => j > 0 && this.off(l.from, p) > 24.5);
      let b = l.pts.length - 1;
      while (this.off(l.to, l.pts[b]) < 24.5) b--;
      return [{ ...l, pts: l.pts.slice(a, b), level: l.level.slice(a, b), left: i % 4 === 3 }];
    });

    const trees = this.meadow(g);

    const deck = (c: CanvasRenderingContext2D, a: Pt[], b: Pt[]) => {
      for (const p of [a, b]) {
        this.strip(c, p, 0, 14.5);
        c.fillStyle = ROAD;
        c.fill();
      }
      // The strip of planting between the two directions.
      this.strip(c, a, -17.7, 3.4);
      c.fillStyle = "#6f8068";
      c.fill();
      c.fillStyle = PAINT;
      for (const p of [a, b]) {
        this.dashes(c, p, 0, 2, 3);
        this.strip(c, p, -11.6, 0.5);
        c.fill();
        this.strip(c, p, 11.6, 0.5);
        c.fill();
      }
    };
    // Middle of each carriageway.
    const mid = (n: number): Pt[] =>
      line(n).map(([x, y]) =>
        n < 4 || (n >= 8 && n < 12) ? [Math.sign(x) * 17.7, y] : [x, Math.sign(y) * 17.7],
      );
    const ribbon = (c: CanvasRenderingContext2D, pts: Pt[]) => {
      if (pts.length < 2) return;
      this.strip(c, pts, 0, 9.4);
      c.fillStyle = ROAD;
      c.fill();
      c.fillStyle = PAINT;
      for (const side of [-7.6, 7.6]) {
        this.strip(c, pts, side, 0.5);
        c.fill();
      }
    };
    const runs = (l: { pts: Pt[]; level: Level[] }, want: Level) => {
      const a = l.level.indexOf(want);
      const b = l.level.lastIndexOf(want);
      return a < 0 ? [] : l.pts.slice(Math.max(0, a - 1), b + 2);
    };
    // A shadow falls on what is there, and on the open ground only once.
    const bridge = (
      c: CanvasRenderingContext2D,
      under: CanvasRenderingContext2D,
      pts: Pt[],
      half: number,
    ) => {
      if (pts.length < 3) return;
      under.save();
      if (under !== g) under.globalCompositeOperation = "source-atop";
      under.filter = `blur(${3 * this.s * this.dpr}px)`;
      under.translate(SUN[0] * 34 * this.s, -SUN[1] * -46 * this.s);
      this.strip(under, pts, 0, half);
      under.fillStyle = "rgba(38,54,60,.5)";
      under.fill();
      under.restore();
      c.save();
      c.translate(0, 7 * this.s);
      this.strip(c, pts, 0, half);
      c.fillStyle = "#5d6967";
      c.fill();
      c.restore();
    };
    const rails = (c: CanvasRenderingContext2D, pts: Pt[], half: number) => {
      if (pts.length < 3) return;
      for (const side of [-half, half]) {
        this.strip(c, pts, side, 1.3);
        c.fillStyle = "#f1ede0";
        c.fill();
      }
    };

    for (const l of slips) ribbon(g, runs(l, 0));
    deck(g, mid(0), mid(8));
    this.wood(g, trees);

    for (const l of slips) {
      const pts = runs(l, 1);
      const over = l.left
        ? pts.filter(([x, y]) => Math.abs(x) < 92 && Math.abs(y) > 130 && Math.abs(y) < 330)
        : [];
      const groups = this.split(over);
      for (const o of groups) bridge(m, g, o, 10.5);
      ribbon(m, pts);
      for (const o of groups) rails(m, o, 10);
    }

    const a = mid(4);
    const b = mid(12);
    const span = a.filter(([x]) => Math.abs(x) < 345).map(([x]): Pt => [x, 0]);
    bridge(t, m, span, 34);
    bridge(t, g, span, 34);
    for (const l of slips) ribbon(t, runs(l, 2));
    deck(t, a, b);
    rails(t, span, 33);

    this.haze([g, m, t]);
  }

  private off(arm: Arm, [x, y]: Pt) {
    return arm % 2 ? Math.abs(y) : Math.abs(x);
  }

  private split(pts: Pt[]) {
    const out: Pt[][] = [];
    pts.forEach((p, i) => {
      const q = pts[i - 1];
      if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > STEP * 2) out.push([]);
      out[out.length - 1].push(p);
    });
    return out;
  }

  /** Grass, and where the trees will stand. */
  private meadow(c: CanvasRenderingContext2D) {
    const rand = seeded(4211);
    c.fillStyle = this.colors.ground;
    c.fillRect(0, 0, this.w, this.h);
    const taken = new Set<string>();
    const cell = 13;
    for (const [i, l] of LANES.entries()) {
      const r = i % 4 < 2 ? 2 : 1;
      for (const [x, y] of l.pts)
        for (let a = -r; a <= r; a++)
          for (let b = -r; b <= r; b++)
            taken.add(`${Math.round(x / cell) + a},${Math.round(y / cell) + b}`);
    }
    const patch = (x: number, y: number) =>
      Math.sin(x * 0.011 + 1.3) + Math.sin(y * 0.013 - x * 0.004) + Math.sin((x + y) * 0.023) * 0.6;
    // Rough grass first, in wide soft strokes.
    c.save();
    c.filter = `blur(${22 * this.s * this.dpr}px)`;
    for (let i = 0; i < 150; i++) {
      const [x, y, k] = this.to([rand() * 2400 - 1300, rand() * 2000 - 1000]);
      c.fillStyle = rand() > 0.45 ? "rgba(222,216,178,.42)" : "rgba(92,118,98,.42)";
      c.beginPath();
      c.ellipse(x, y, (40 + rand() * 90) * k, (16 + rand() * 40) * k, rand() * 3, 0, 7);
      c.fill();
    }
    c.restore();
    const trees: [number, number, number, number][] = [];
    for (let i = 0; i < 21000; i++) {
      const wx = rand() * 2500 - 1350;
      const wy = rand() * 2100 - 1100;
      const size = rand();
      const p = patch(wx, wy);
      if (p < -0.1 && rand() > 0.16) continue;
      if (taken.has(`${Math.round(wx / cell)},${Math.round(wy / cell)}`)) continue;
      const [x, y, k] = this.to([wx, wy]);
      if (x < -20 || x > this.w + 20 || y < -20 || y > this.h + 30) continue;
      trees.push([x, y, (4.5 + size * 6.5) * k, rand()]);
    }
    trees.sort((a, b) => a[1] - b[1]);
    return trees;
  }

  private wood(c: CanvasRenderingContext2D, trees: [number, number, number, number][]) {
    // All shadows in one go, so where they meet they do not get darker.
    c.beginPath();
    const tilt = Math.atan2(SUN[1], SUN[0]);
    for (const [x, y, r, v] of trees) {
      const len = r * (2.6 + v);
      c.moveTo(x, y);
      c.ellipse(x + SUN[0] * len * 0.8, y + SUN[1] * len * 0.8, len, r * 0.72, tilt, 0, 7);
    }
    c.fillStyle = "rgba(44,66,66,.34)";
    c.fill();
    for (const [x, y, r, v] of trees) {
      const l = Math.round(v * 22);
      // A crown is six leafy lumps, warm on the side of the sun.
      for (let i = 0; i < 6; i++) {
        const q = i * 1.047 + v * 6;
        const d = i ? r * 0.56 : 0;
        const up = Math.round((Math.cos(q) - Math.sin(q) * 0.5) * 9 + l);
        c.fillStyle = `rgb(${66 + up},${94 + up},${74 + up * 0.8})`;
        c.beginPath();
        c.arc(x + Math.cos(q) * d, y + Math.sin(q) * d, r * 0.6, 0, 7);
        c.fill();
      }
      for (let i = 0; i < 4; i++) {
        const q = -1.15 + i * 0.5 + v * 0.4;
        const d = i ? r * 0.62 : r * 0.2;
        c.fillStyle = `rgba(${226 + l},${206 + l},${140 + l},.34)`;
        c.beginPath();
        c.arc(x + Math.cos(q) * d, y + Math.sin(q) * d, r * 0.3, 0, 7);
        c.fill();
      }
    }
  }

  /** Mist lies in the low ground: thick on the grass, thin on the slip roads, none on the bridge. */
  private haze([low, middle]: CanvasRenderingContext2D[]) {
    const rand = seeded(909);
    for (let i = 0; i < 34; i++) {
      const p: Pt = [rand() * 1700 - 850, rand() * 1500 - 750];
      const [x, y, k] = this.to(p);
      const r = (110 + rand() * 170) * k;
      for (const [c, o] of [
        [low, 0.4],
        [middle, 0.16],
      ] as [CanvasRenderingContext2D, number][]) {
        c.save();
        if (c === middle) c.globalCompositeOperation = "source-atop";
        c.translate(x, y);
        c.rotate(-0.28);
        c.scale(1, 0.4);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, `rgba(250,244,232,${o})`);
        g.addColorStop(0.5, `rgba(250,244,232,${o * 0.42})`);
        g.addColorStop(1, "rgba(250,244,232,0)");
        c.fillStyle = g;
        c.fillRect(-r, -r, r * 2, r * 2);
        c.restore();
      }
    }
  }

  /** The names of the two towns stand on their own road, just inside the picture. */
  signs() {
    if (this.lane < 0) return null;
    const t = this.tracks[this.lane];
    const ok = (i: number) =>
      t.x[i] > 26 && t.x[i] < this.w - 22 && t.y[i] > 52 && t.y[i] < this.h - 48;
    let a = 0;
    while (a < t.n - 1 && !ok(a)) a++;
    let b = t.n - 1;
    while (b > 0 && !ok(b)) b--;
    // The plate takes the first place around its dot where it covers nothing of the route.
    const wide = 134;
    const places = [
      ["right", 14, -20],
      ["left", -14 - wide, -20],
      ["up-right", -10, -56],
      ["up-left", 10 - wide, -56],
      ["down-right", -10, 16],
      ["down-left", 10 - wide, 16],
    ] as const;
    return [a, b].map((i) => {
      const x = t.x[i];
      const y = t.y[i];
      let side = "right";
      let least = Number.POSITIVE_INFINITY;
      for (const [name, dx, dy] of places) {
        const l = x + dx;
        const u = y + dy;
        let hits = l < 0 || l + wide > this.w || u < 0 || u + 40 > this.h - 14 ? 9999 : 0;
        for (let n = 0; n < t.n; n++)
          if (t.x[n] > l && t.x[n] < l + wide && t.y[n] > u && t.y[n] < u + 40) hits++;
        if (hits < least) {
          least = hits;
          side = name;
        }
      }
      return { x, y, side };
    });
  }
}
