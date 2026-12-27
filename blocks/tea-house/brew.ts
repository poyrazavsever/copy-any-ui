import { GLASS_BODY } from "./glass";
import { drawLeaf, type Leaf, makeLeaves, moveLeaves } from "./leaves";
import { LONGEST, strengthAt, type Tea, through } from "./teas";
import { Water } from "./water";

export type Shape = "glass" | "bowl";

/** The glass is drawn in this box; the water fills the part between the walls. */
export const GLASS = { w: 400, h: 520, left: 21, right: 379, top: 79, bottom: 468 };
const SHADES = 1024;
const DARKEST = 6;

const bodies: Record<Shape, string> = {
  glass: GLASS_BODY,
  bowl: "M0 200A200 200 0 1 1 400 200A200 200 0 1 1 0 200Z",
};

type Setup = {
  canvas: HTMLCanvasElement;
  shape: Shape;
  tea: Tea;
  right: number;
  /** Where the clock stands when the cup is first seen. */
  minutes: number;
  still: boolean;
  /** Minutes in the cup for one second in front of it. */
  pace: number;
  onMinutes?: (minutes: number) => void;
  onColour?: (light: [number, number, number]) => void;
  onReady: () => void;
};

export class Brew {
  minutes: number;
  running = false;
  private set: Setup;
  private tea: Tea;
  private right: number;
  private water: Water;
  private leaves: Leaf[];
  private ctx: CanvasRenderingContext2D;
  private small = document.createElement("canvas");
  private smallCtx: CanvasRenderingContext2D;
  private pixels: ImageData;
  private ink: Uint32Array;
  private shades = new Uint32Array(SHADES + 1);
  private depth: Float32Array;
  private body: Path2D;
  private round: boolean;
  private frame = 0;
  private last = 0;
  private beat = 0;
  private seen = false;
  private ready = false;
  private gone = false;
  /** What somebody asked for while the first moments were still being worked out. */
  private asked: (() => void) | null = null;
  private rinse = 0;
  private pour = 7;
  private watch: IntersectionObserver;
  private fit: ResizeObserver;

  constructor(set: Setup) {
    const ctx = set.canvas.getContext("2d");
    const smallCtx = this.small.getContext("2d");
    if (!ctx || !smallCtx) throw new Error("No canvas");
    this.set = set;
    this.ctx = ctx;
    this.smallCtx = smallCtx;
    this.tea = set.tea;
    this.right = set.right;
    this.minutes = set.minutes;
    this.round = set.shape === "bowl";
    this.water = this.round
      ? new Water(64, 64, { round: true })
      : new Water(64, 68, { weight: 22 });
    const { fw, fh } = this.water;
    this.small.width = fw;
    this.small.height = fh;
    this.pixels = smallCtx.createImageData(fw, fh);
    this.ink = new Uint32Array(this.pixels.data.buffer);
    this.depth = Float32Array.from({ length: fw * fh }, (_, i) => {
      const x = (((i % fw) + 0.5) / fw) * 2 - 1;
      const y = ((((i / fw) | 0) + 0.5) / fh) * 2 - 1;
      return this.round
        ? Math.max(0.16, 1.12 - 0.86 * (x * x + y * y))
        : 0.6 + 0.42 * Math.sqrt(1 - x * x);
    });
    this.body = new Path2D(bodies[set.shape]);
    this.leaves = this.newLeaves();
    this.mixShades();
    this.fit = new ResizeObserver(() => this.resize());
    this.fit.observe(set.canvas);
    this.watch = new IntersectionObserver(([entry]) => {
      this.seen = entry.isIntersecting;
      this.wake();
    });
    this.watch.observe(set.canvas);
    document.addEventListener("visibilitychange", this.wake);
    this.resize();
    if (set.still || this.round) {
      this.settle();
      this.ready = true;
      set.onReady();
    } else this.warm(230);
  }

  close() {
    this.gone = true;
    cancelAnimationFrame(this.frame);
    this.fit.disconnect();
    this.watch.disconnect();
    document.removeEventListener("visibilitychange", this.wake);
  }

  /** Fresh water, and other leaves if you like. */
  serve(tea: Tea, right: number, run: boolean) {
    if (!this.ready) {
      this.asked = () => this.serve(tea, right, run);
      return;
    }
    this.tea = tea;
    this.right = right;
    this.minutes = 0;
    this.running = run;
    this.pour = (this.pour * 5 + 3) % 1000;
    this.mixShades();
    if (this.set.still) {
      this.minutes = right;
      this.running = false;
      this.leaves = this.newLeaves();
      this.settle();
      return;
    }
    this.leaves = this.newLeaves();
    this.rinse = 0.5;
    this.water.push(this.water.w / 2, 4, 0, 26, 9);
    this.wake();
  }

  /** Shows a finished cup without a clock, for the bowl before the timer starts. */
  show(tea: Tea, minutes: number, right: number) {
    this.tea = tea;
    this.right = right;
    this.minutes = minutes;
    this.running = false;
    this.mixShades();
    this.settle();
  }

  to(minutes: number, run = this.running) {
    if (!this.ready) {
      this.asked = () => this.to(minutes, run);
      return;
    }
    this.minutes = minutes;
    this.running = run && !this.set.still;
    if (this.set.still) this.settle();
    else this.wake();
  }

  /** x and y as parts of the canvas from 0 to 1, the push in the same measure a second. */
  stir(x: number, y: number, dx: number, dy: number) {
    if (this.set.still) return;
    const [cx, cy] = this.cell(x, y);
    const cap = (n: number) => Math.max(-34, Math.min(34, n * this.water.w * 0.07));
    this.water.push(cx, cy, cap(dx), cap(dy), 5);
    this.wake();
  }

  /** One turn of a spoon, for the keyboard. */
  swirl() {
    if (this.set.still) return;
    const { w, h } = this.water;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const [x, y] = [w * (0.5 + Math.cos(a) * 0.26), h * (0.5 + Math.sin(a) * 0.26)];
      this.water.push(x, y, -Math.sin(a) * 24, Math.cos(a) * 24, 6);
    }
    this.wake();
  }

  private newLeaves() {
    return makeLeaves(this.round ? 20 : 17, this.water, 40 + this.pour, this.round);
  }

  private cell(x: number, y: number): [number, number] {
    if (this.round) return [x * this.water.w, y * this.water.h];
    return [
      ((x * GLASS.w - GLASS.left) / (GLASS.right - GLASS.left)) * this.water.w,
      ((y * GLASS.h - GLASS.top) / (GLASS.bottom - GLASS.top)) * this.water.h,
    ];
  }

  private mixShades() {
    for (let i = 0; i <= SHADES; i++) {
      const [r, g, b] = through(this.tea, (i / SHADES) * DARKEST).map((v) => Math.round(v * 255));
      this.shades[i] = (255 << 24) | (b << 16) | (g << 8) | r;
    }
  }

  private resize() {
    const { canvas } = this.set;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (!w || (w === canvas.width && h === canvas.height)) return;
    canvas.width = w;
    canvas.height = h;
    if (this.ready) this.draw();
  }

  /** Everything at rest: even colour, open leaves. */
  private settle() {
    this.water.still();
    this.water.fill(strengthAt(this.minutes, this.right));
    const part = this.minutes / this.right;
    for (const l of this.leaves) {
      l.open = Math.min(1, Math.max(0, (part - l.late * 0.8) / 0.55));
      if (!this.round && part > l.late) l.y = l.rest;
    }
    this.draw();
  }

  /** Runs the first moments unseen, in small bites, so that the page never waits. */
  private warm(steps: number) {
    const goal = this.minutes;
    this.minutes = 0;
    let done = 0;
    const bite = () => {
      if (this.gone) return;
      const until = performance.now() + 9;
      while (done < steps && performance.now() < until) {
        this.minutes = (goal * ++done) / steps;
        this.tick(1 / 30);
      }
      if (done < steps) {
        setTimeout(bite, 6);
        return;
      }
      this.ready = true;
      this.draw();
      this.set.onReady();
      this.running = true;
      this.asked?.();
      this.asked = null;
      this.wake();
    };
    bite();
  }

  private wake = () => {
    const go = this.ready && this.seen && !document.hidden && !this.gone;
    if (!go) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    } else if (!this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.loop);
    }
  };

  private loop = (now: number) => {
    const dt = Math.min(0.034, (now - this.last) / 1000);
    // The bowl steeps for minutes, so it is painted 24 times a second.
    if (this.round && this.running && now - this.last < 40) {
      this.frame = requestAnimationFrame(this.loop);
      return;
    }
    this.last = now;
    if (this.running && this.set.pace && !this.rinse) {
      this.minutes = Math.min(LONGEST, this.minutes + dt * this.set.pace);
      if (this.minutes >= LONGEST) this.running = false;
      this.set.onMinutes?.(this.minutes);
    }
    const need = this.tick(dt);
    this.draw();
    const rests = !this.running && !this.rinse && Math.abs(need) < 0.03 && this.water.speed < 0.7;
    this.frame = rests ? 0 : requestAnimationFrame(this.loop);
  };

  private tick(dt: number) {
    const { water, leaves } = this;
    if (this.rinse) {
      water.thin(Math.exp(-dt * 9));
      this.rinse = Math.max(0, this.rinse - dt);
      if (!this.rinse) water.fill(0);
    }
    const part = this.minutes / this.right;
    const need = this.rinse ? 0 : strengthAt(this.minutes, this.right) - water.mean;
    if (need < -0.02) water.thin(Math.exp(-dt * 3));
    else if (need > 0) {
      const reach = 2.3;
      const all = water.fw * water.fh * (this.round ? 0.78 : 1);
      const each = Math.min(
        0.3,
        (need * all * 2.2 * dt) / (leaves.length * Math.PI * reach * reach),
      );
      for (const l of leaves) {
        const side = Math.sin(this.beat * 1.7 + l.late * 40) * l.size * 2;
        water.bleed(l.x + Math.cos(l.turn) * side, l.y + Math.sin(l.turn) * side, each, reach);
      }
      // Far behind the clock (somebody dragged it): the whole cup catches up.
      if (need > 0.45) for (let i = 0; i < water.tea.length; i++) water.tea[i] += need * dt * 0.7;
    }
    this.beat += dt;
    if (this.running && this.round) {
      const a = this.beat * 0.5;
      const [x, y] = [
        water.w * (0.5 + Math.cos(a) * 0.24),
        water.h * (0.5 + Math.sin(a * 1.3) * 0.24),
      ];
      water.push(x, y, Math.cos(a * 2.1) * 20 * dt, Math.sin(a * 1.7) * 20 * dt, 8);
    }
    moveLeaves(leaves, water, dt, part, this.round);
    water.step(dt, (this.round ? 0.07 : 0.02) + 0.16 * Math.max(0, part - 0.6));
    return need;
  }

  private draw() {
    const { ctx, water, depth, ink, shades, round } = this;
    const { canvas } = this.set;
    const tea = water.tea;
    const { fw, fh } = water;
    const scale = SHADES / DARKEST;
    for (let y = 0; y < fh; y++)
      for (let x = 0; x < fw; x++) {
        // The wall cells hold nothing: they borrow from their neighbour.
        const i = y * fw + x;
        const from = Math.min(fh - 2, Math.max(1, y)) * fw + Math.min(fw - 2, Math.max(1, x));
        const at = tea[from] * depth[i] * scale;
        ink[i] = shades[at < 0 ? 0 : at > SHADES ? SHADES : at | 0];
      }
    this.smallCtx.putImageData(this.pixels, 0, 0);
    const box = round
      ? { x: 0, y: 0, w: 400, h: 400 }
      : {
          x: GLASS.left,
          y: GLASS.top,
          w: GLASS.right - GLASS.left,
          h: GLASS.bottom - GLASS.top,
        };
    const k = canvas.width / 400;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, 400, 520);
    ctx.save();
    ctx.clip(this.body);
    for (const l of this.leaves) {
      ctx.save();
      ctx.translate(box.x + (l.x / water.w) * box.w, box.y + (l.y / water.h) * box.h);
      drawLeaf(ctx, l, this.tea, round ? 62 : 74);
      ctx.restore();
    }
    ctx.globalCompositeOperation = "multiply";
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(this.small, box.x, box.y, box.w, box.h);
    ctx.restore();
    this.set.onColour?.(through(this.tea, water.mean));
  }
}
