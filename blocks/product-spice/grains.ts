/* The grains: what they look like and how they fall. Works without a browser, so the server can
 * draw the same heaps that the canvas later moves. */
import { type Kind, type Mix, SLOTS } from "./spices";

export const W = 176;
export const H = 80;
/** Grains for one gram. */
export const PER_GRAM = 70;
export const slotX = (slot: number) => ((slot + 0.5) * W) / SLOTS;

export function dice(seed: number) {
  let s = seed;
  const roll = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  /* The first throws of neighbouring seeds are too much alike. */
  roll();
  roll();
  return roll;
}

/* ---------- shapes, about one unit across ---------- */

const shapes: Record<Kind, [number, number][]> = {
  powder: [
    [-0.5, -0.1],
    [-0.2, -0.46],
    [0.32, -0.4],
    [0.52, 0.05],
    [0.2, 0.46],
    [-0.3, 0.38],
  ],
  seed: [
    [-0.86, 0],
    [-0.5, -0.27],
    [0.1, -0.33],
    [0.62, -0.2],
    [0.9, 0.02],
    [0.55, 0.25],
    [0, 0.32],
    [-0.55, 0.24],
  ],
  ball: [
    [-0.56, 0],
    [-0.4, -0.4],
    [0, -0.56],
    [0.4, -0.4],
    [0.56, 0],
    [0.4, 0.4],
    [0, 0.56],
    [-0.4, 0.4],
  ],
  clove: [
    [-1, -0.1],
    [0.3, -0.17],
    [0.5, -0.46],
    [0.72, -0.2],
    [1.02, -0.26],
    [0.92, 0.02],
    [1.02, 0.3],
    [0.7, 0.22],
    [0.46, 0.44],
    [0.3, 0.17],
    [-1, 0.12],
  ],
  bark: [
    [-0.95, -0.26],
    [0.8, -0.34],
    [0.95, 0.1],
    [0.4, 0.24],
    [-0.9, 0.3],
  ],
  flake: [
    [-0.7, -0.2],
    [-0.1, -0.52],
    [0.66, -0.3],
    [0.5, 0.24],
    [0.02, 0.5],
    [-0.5, 0.36],
  ],
  chunk: [
    [-0.56, -0.24],
    [-0.1, -0.56],
    [0.5, -0.34],
    [0.56, 0.2],
    [0.06, 0.54],
    [-0.46, 0.34],
  ],
};

/** One grain as an outline, turned and a little irregular. */
export function outline(
  kind: Kind,
  cx: number,
  cy: number,
  size: number,
  turn: number,
  rnd: () => number,
) {
  const c = Math.cos(turn) * size;
  const s = Math.sin(turn) * size;
  const p = shapes[kind].map(([x, y]) => {
    const k = 0.88 + rnd() * 0.24;
    return `${(cx + (x * c - y * s) * k).toFixed(1)} ${(cy + (x * s + y * c) * k).toFixed(1)}`;
  });
  return `M${p.join("L")}Z`;
}

/* ---------- the tray ---------- */

export type Grain = {
  /** The spice it belongs to. */
  id: string;
  /** Which of the nine drawings it uses: three shades in three positions. */
  look: number;
  /** Smooth grains roll further, so the heaps get a natural foot. */
  smooth: boolean;
  /** Where it lies inside its cell. */
  dx: number;
  dy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  mode: "still" | "fall" | "swirl" | "gone";
  /** How finely it is ground, and into which mix. */
  fine: number;
  mix: number;
  turn: number;
  reach: number;
  lift: number;
};

const FALL = 210;
const MIDDLE = W / 2;

export class Tray {
  cells: (Grain | null)[] = new Array(W * H).fill(null);
  grains: Grain[] = [];
  private queue: { id: string; x: number; wait: number }[] = [];
  private rnd: () => number;
  private uneven = false;

  constructor(seed = 77) {
    this.rnd = dice(seed);
  }

  private make(id: string, x: number): Grain {
    const r = this.rnd;
    return {
      id,
      look: Math.floor(r() * 9),
      smooth: r() < 0.36,
      dx: (r() - 0.5) * 0.9,
      dy: (r() - 0.5) * 0.8,
      x: Math.max(1, Math.min(W - 2, x + (r() + r() - 1) * 3.4)),
      y: -4 - r() * 8,
      vx: (r() - 0.5) * 5,
      vy: 34 + r() * 14,
      mode: "fall",
      fine: 0,
      mix: 0,
      turn: 0,
      reach: 0,
      lift: 0,
    };
  }

  private free(x: number, y: number) {
    return x >= 0 && x < W && y < H && (y < 0 || !this.cells[y * W + x]);
  }

  /** Where a grain on this cell would slide to. */
  private next(g: Grain, x: number, y: number): [number, number] | null {
    if (y >= H - 1) return null;
    if (this.free(x, y + 1)) return [x, y + 1];
    const side = this.rnd() < 0.5 ? -1 : 1;
    for (const d of [side, -side]) {
      if (!this.free(x + d, y)) continue;
      if (this.free(x + d, y + 1)) return [x + d, y + 1];
      if (g.smooth && this.free(x + 2 * d, y) && this.free(x + 2 * d, y + 1))
        return [x + 2 * d, y + 1];
    }
    return null;
  }

  private land(g: Grain, x: number, y: number) {
    let cy = Math.min(H - 1, y);
    while (cy >= 0 && this.cells[cy * W + x]) cy--;
    if (cy < 0) {
      /* No room up there yet: it comes down again a moment later. */
      g.y = -6;
      g.vy = 0;
      return;
    }
    let cx = x;
    /* It rolls on at once for a bit, otherwise a fast stream would build a tower. */
    for (let i = 0; i < 26; i++) {
      const to = this.next(g, cx, cy);
      if (!to || to[1] < 0) break;
      [cx, cy] = to;
    }
    g.mode = "still";
    g.x = cx;
    g.y = cy;
    this.cells[cy * W + cx] = g;
    this.uneven = true;
  }

  /** The finished heaps at once, without any falling. */
  fill(mix: Mix) {
    this.cells.fill(null);
    this.grains = [];
    this.queue = [];
    /* All places grow at the same time, so that neighbours lean on each other. */
    const left = mix.map((p) => (p ? p.grams * PER_GRAM : 0));
    const most = Math.max(...left);
    for (let round = 0; round < most; round++)
      mix.forEach((p, slot) => {
        if (
          !p ||
          Math.floor((round * left[slot]) / most) === Math.floor(((round + 1) * left[slot]) / most)
        )
          return;
        this.drop(p.id, slotX(slot));
      });
    this.uneven = false;
  }

  private drop(id: string, at: number) {
    const g = this.make(id, at);
    let x = Math.round(g.x);
    let y = 0;
    for (let to = this.next(g, x, y); to; to = this.next(g, x, y)) [x, y] = to;
    this.grains.push(g);
    this.land(g, x, y);
  }

  pour(id: string, slot: number, grams: number, seconds: number, still = false) {
    const count = grams * PER_GRAM;
    for (let i = 0; i < count; i++) {
      if (still) this.drop(id, slotX(slot));
      else this.queue.push({ id, x: slotX(slot), wait: (i / count) * seconds });
    }
  }

  /** Takes grains of one spice away, from the top. */
  take(id: string, grams: number) {
    let count = grams * PER_GRAM;
    this.queue = this.queue.filter((q) => q.id !== id || count-- <= 0);
    const mine = this.grains
      .filter((g) => g.id === id && g.mode !== "gone")
      .sort((a, b) => a.y - b.y);
    for (const g of mine.slice(0, Math.max(0, count))) this.lose(g);
    this.grains = this.grains.filter((g) => g.mode !== "gone");
    this.uneven = true;
  }

  private lose(g: Grain) {
    if (g.mode === "still") this.cells[g.y * W + g.x] = null;
    g.mode = "gone";
  }

  count(id?: string) {
    const here = this.grains.filter((g) => g.mode !== "gone" && (!id || g.id === id)).length;
    return here + this.queue.filter((q) => !id || q.id === id).length;
  }

  /** 0 to 1: how much of what lies in the tray has been ground. */
  fineness() {
    if (this.grains.length === 0) return 0;
    return this.grains.reduce((sum, g) => sum + g.fine, 0) / this.grains.length;
  }

  clear() {
    this.cells.fill(null);
    this.grains = [];
    this.queue = [];
  }

  /** Lifts everything into the whirl. `mix` is the number of the blend it is ground into. */
  lift(mix: number) {
    for (const g of this.grains) {
      if (g.mode === "swirl" || g.mode === "gone") continue;
      if (g.mode === "still") this.cells[g.y * W + g.x] = null;
      const r = this.rnd;
      g.mode = "swirl";
      g.lift = r() ** 1.5 * 40;
      g.reach = (24 + g.lift * 1.05) * (0.35 + Math.sqrt(r()) * 0.65);
      g.turn =
        Math.acos(Math.max(-1, Math.min(1, (g.x - MIDDLE) / g.reach))) * (r() < 0.5 ? 1 : -1);
      g.vx = g.vy = 0;
      if (g.mix !== mix) {
        g.fine *= 0.5;
        g.mix = mix;
      }
    }
  }

  release() {
    for (const g of this.grains) {
      if (g.mode !== "swirl") continue;
      g.mode = "fall";
      g.vx = (MIDDLE - g.x) * 1.5 - Math.sin(g.turn) * 16;
      g.vy = -12 * this.rnd();
    }
  }

  step(dt: number, spin: number) {
    let busy = this.queue.length > 0;
    if (busy) {
      for (const q of this.queue) q.wait -= dt;
      for (const q of this.queue) if (q.wait <= 0) this.grains.push(this.make(q.id, q.x));
      this.queue = this.queue.filter((q) => q.wait > 0);
    }
    for (const g of this.grains) {
      if (g.mode === "swirl") {
        busy = true;
        g.turn += dt * spin * (4.5 + 150 / (g.reach + 14));
        const x = MIDDLE + Math.cos(g.turn) * g.reach;
        const y = H - 9 - g.lift + Math.sin(g.turn) * g.reach * 0.15;
        const pull = 1 - Math.exp(-dt * 7);
        g.x += (x - g.x) * pull;
        g.y += (y - g.y) * pull;
        g.fine = Math.min(1, g.fine + dt * spin * 0.55);
      } else if (g.mode === "fall") {
        busy = true;
        g.vy += FALL * dt;
        g.vx *= Math.exp(-dt * 1.2);
        g.x += g.vx * dt;
        if (g.x < 0 || g.x > W - 1) {
          g.x = Math.max(0, Math.min(W - 1, g.x));
          g.vx *= -0.3;
        }
        const x = Math.round(g.x);
        const to = g.y + g.vy * dt;
        let y = Math.floor(g.y);
        while (y < to && this.free(x, y + 1)) y++;
        if (y < to - 1 || y >= H - 1 || !this.free(x, y + 1)) this.land(g, x, Math.max(0, y));
        else g.y = to;
      }
    }
    if (this.uneven) {
      let moved = false;
      /* Two passes a frame, from the floor up: heaps settle quickly but visibly. */
      for (let pass = 0; pass < 2; pass++)
        for (let y = H - 2; y >= 0; y--)
          for (let x = 0; x < W; x++) {
            const g = this.cells[y * W + x];
            if (!g) continue;
            const to = this.next(g, x, y);
            if (!to || to[1] < 0) continue;
            this.cells[y * W + x] = null;
            this.cells[to[1] * W + to[0]] = g;
            g.x = to[0];
            g.y = to[1];
            moved = true;
          }
      this.uneven = moved;
      busy ||= moved;
    }
    if (this.grains.some((g) => g.mode === "gone"))
      this.grains = this.grains.filter((g) => g.mode !== "gone");
    return busy;
  }
}
