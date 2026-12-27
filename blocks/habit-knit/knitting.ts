import { type Day, HABITS, PANEL, STITCHES } from "./data";
import { isDeep, type Pattern } from "./pattern";
import { ROW, type Skein, SPRITE, shade, spin, yarn } from "./wool";

/**
 * The scarf on its needles. `show` takes the days and works out by itself what has to be knitted or
 * unravelled to get there. Finished rows are stamped once into a bitmap that is then drawn in
 * slices, so the whole scarf can swing without painting its stitches again.
 */

const PANELS = HABITS.length;
/** Live loop between the last row and the needle, in stitch widths. */
const LOOP = 0.62;
const TASSEL = 4.6;
const SPEED = 12;

type Panel = { done: number; goal: number; plain: boolean };
type Spring = { x: number; v: number };
type Patch = { row: number; habit: number; done: number };

const spring = (s: Spring, to: number, stiffness: number, damping: number, dt: number) => {
  s.v += ((to - s.x) * stiffness - s.v * damping) * dt;
  s.x += s.v * dt;
};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const pop = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

export class Knitting {
  private ctx: CanvasRenderingContext2D;
  private cloth = document.createElement("canvas");
  private days: readonly Day[] = [];
  private pattern: Pattern = "Zigzag";
  private skeins: Skein[] = [];
  /** Rows already off the needles. */
  private rows = 0;
  private panels: Panel[] = HABITS.map(() => ({ done: 0, goal: 0, plain: false }));
  private patches: Patch[] = [];
  /** Set while a day is being closed. */
  private closing = false;
  private wave = -1;
  private slide: Spring = { x: 0, v: 0 };
  private swing: Spring = { x: 0, v: 0 };
  private ripple: Spring = { x: 0, v: 0 };
  private tug: Spring = { x: 0, v: 0 };
  private hand: Spring = { x: 0, v: 0 };
  private slack: Spring[] = HABITS.map(() => ({ x: 1, v: 0 }));
  private worked = 0;
  private st = 10;
  private dpr = 1;
  private left = 0;
  private needle = 0;
  private width = 0;
  private height = 0;
  private frame = 0;
  private last = 0;
  private visible = true;
  private cleanup: () => void;
  still = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private stage: HTMLElement,
    private hang: HTMLElement,
    private balls: () => (HTMLElement | null)[],
    private ready: () => void,
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    this.ctx = ctx;
    const resize = new ResizeObserver(() => this.measure());
    resize.observe(this.stage);
    const seen = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this.wake();
    });
    seen.observe(canvas);
    this.cleanup = () => {
      resize.disconnect();
      seen.disconnect();
      cancelAnimationFrame(this.frame);
    };
  }

  destroy() {
    this.cleanup();
  }

  show(days: readonly Day[], pattern: Pattern) {
    const before = this.days;
    const rows = days.length - 1;
    this.days = days;
    const first = !before.length;
    if (pattern !== this.pattern && !first && !this.still) this.wave = 0;
    this.pattern = pattern;
    if (first || Math.abs(rows - (before.length - 1)) > 1) {
      this.reset();
      return;
    }
    if (this.closing && days !== before) this.close();
    const open = days[rows].marks;
    if (rows > this.rows) {
      // Whatever was not kept is worked in plain wool, then the row comes off the needle.
      this.closing = true;
      this.panels.forEach((p, h) => {
        if (p.goal === 0) {
          p.done = days[this.rows].marks[h] ? p.done : 0;
          p.plain = !days[this.rows].marks[h];
          p.goal = PANEL;
        }
      });
    } else if (rows < this.rows) {
      this.rows = rows;
      this.slide.x += 1;
      this.panels = open.map((kept) => ({ done: PANEL, goal: kept ? PANEL : 0, plain: !kept }));
      this.stamp();
      this.swing.v -= 9;
    } else {
      open.forEach((kept, h) => {
        const p = this.panels[h];
        if (kept) p.plain = false;
        p.goal = kept ? PANEL : 0;
      });
      for (let row = 0; row < rows; row++) {
        if (days[row] === before[row]) continue;
        days[row].marks.forEach((kept, habit) => {
          if (kept !== before[row].marks[habit]) this.patches.push({ row, habit, done: 0 });
        });
      }
    }
    if (this.still) this.reset();
    else this.wake();
  }

  /** A push from the pointer, in pixels per millisecond. */
  push(speed: number, depth: number) {
    if (this.still) return;
    this.swing.v += clamp(speed, -3, 3) * 2.6 * depth;
    this.ripple.v += clamp(speed, -3, 3) * 5 * (1 - Math.abs(depth - 0.5));
    this.wake();
  }

  /** Straight to the finished state. */
  private reset() {
    const last = this.days.length - 1;
    this.rows = last;
    this.closing = false;
    this.patches = [];
    this.wave = -1;
    this.panels = this.days[last].marks.map((kept) => ({
      done: kept ? PANEL : 0,
      goal: kept ? PANEL : 0,
      plain: false,
    }));
    for (const s of [this.slide, this.swing, this.ripple, this.tug]) {
      s.x = 0;
      s.v = 0;
    }
    if (this.width) {
      this.stamp();
      this.hand.x = this.rest();
      this.hand.v = 0;
      this.paint(0);
    }
  }

  private close() {
    this.closing = false;
    this.rows += 1;
    this.slide.x -= 1;
    this.swing.v += 15;
    this.ripple.v += 12;
    // The day that starts now has nothing on the needles yet.
    this.panels = HABITS.map(() => ({ done: 0, goal: 0, plain: false }));
    this.stamp();
  }

  private measure() {
    const box = this.stage.getBoundingClientRect();
    if (!box.width) return;
    const hang = this.hang.getBoundingClientRect();
    const css = getComputedStyle(this.hang);
    this.width = box.width;
    this.st = hang.width / STITCHES;
    this.left = hang.left - box.left;
    this.needle = hang.top - box.top;
    const long = this.needle + ((this.days.length + 2) * ROW + TASSEL + 3) * this.st;
    this.height = Math.max(box.height, long);
    const limit = Math.sqrt(12_000_000 / (this.width * this.height));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2, limit);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.height = `${this.height}px`;
    const names = [1, 2, 3, 4].map((n) => `--wool-${n}`);
    this.skeins = [...names, ...names.map((n) => `${n}-deep`), "--wool-plain"].map((name) =>
      spin(shade(this.ctx, css.getPropertyValue(name).trim() || "#999"), this.st * this.dpr),
    );
    this.needleColours = [
      css.getPropertyValue("--needle").trim(),
      css.getPropertyValue("--needle-shade").trim(),
      css.getPropertyValue("--needle-light").trim(),
      css.getPropertyValue("--sec-shadow").trim(),
    ];
    if (!this.days.length) return;
    this.stamp();
    if (!this.frame) this.hand.x = this.rest();
    this.paint(0);
    this.ready();
    this.wake();
  }

  private needleColours: string[] = [];

  private wool(kept: boolean, habit: number, row: number, column: number) {
    if (!kept) return this.skeins[2 * PANELS];
    return this.skeins[isDeep(this.pattern, row, column, habit) ? habit + PANELS : habit];
  }

  /* ---------- finished cloth ---------- */

  /** Bitmap row `row` starts this far from its top, in device pixels. */
  private rowTop(row: number) {
    return (this.rows - 1 - row) * ROW * this.st * this.dpr + this.st * this.dpr;
  }

  private stamp() {
    const size = this.st * this.dpr;
    this.cloth.width = Math.ceil((STITCHES + 2) * size);
    this.cloth.height = Math.ceil((this.rows * ROW + 2.5) * size);
    const ctx = this.cloth.getContext("2d");
    if (!ctx) return;
    for (let row = 0; row < this.rows; row++) this.stampRow(ctx, row, 0, STITCHES);
  }

  private stampRow(ctx: CanvasRenderingContext2D, row: number, from: number, to: number) {
    const size = this.st * this.dpr;
    const y = this.rowTop(row) + (ROW / 2 - SPRITE.height / 2) * size;
    for (let c = from; c < to; c++) {
      const habit = Math.floor(c / PANEL);
      const skein = this.wool(this.days[row].marks[habit], habit, row, c % PANEL);
      const sprite = skein.stitches[(row * 7 + c * 5) % 3];
      ctx.drawImage(sprite, (c + 1.5 - SPRITE.width / 2) * size, y);
    }
  }

  /* ---------- time ---------- */

  private wake() {
    if (this.still || this.frame || !this.visible || !this.width) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    const dt = Math.min(0.034, (now - this.last) / 1000);
    this.last = now;
    // Two small steps keep the springs steady on slow screens.
    this.step(dt / 2);
    const busy = this.step(dt / 2);
    this.paint(now / 1000);
    if (busy && this.visible) this.frame = requestAnimationFrame(this.tick);
  };

  /** Where the working needle waits: at the first stitch still to do, or past the end. */
  private rest() {
    const next = this.panels.findIndex((p) => p.done < PANEL);
    return next < 0 ? STITCHES + 1 : next * PANEL;
  }

  private step(dt: number) {
    let busy = false;
    let at = this.rest();
    this.panels.forEach((p, h) => {
      const way = Math.sign(p.goal - p.done);
      if (way) {
        busy = true;
        const before = Math.floor(p.done);
        // Slow into the first stitches, quicker once the rhythm is there.
        const pace = this.closing ? 26 : way < 0 ? 24 : SPEED * (0.55 + 0.09 * p.done);
        p.done =
          way > 0 ? Math.min(p.goal, p.done + pace * dt) : Math.max(p.goal, p.done - pace * dt);
        at = h * PANEL + p.done;
        if (Math.floor(p.done) !== before) {
          // Every loop pulled through gives the cloth a small tug.
          this.tug.v += way > 0 ? -7 : 5;
          this.swing.v += way * (h < PANELS / 2 ? -0.7 : 0.7);
          this.slack[h].v += 7;
          if (p.done === p.goal) this.ripple.v += h < PANELS / 2 ? 6 : -6;
        }
        this.worked = p.done % 1;
      } else if (p.done === 0) p.plain = false;
    });
    if (this.closing && this.panels.every((p) => p.done === PANEL)) this.close();
    const ctx = this.cloth.getContext("2d");
    this.patches = this.patches.filter((patch) => {
      const from = Math.floor(patch.done);
      patch.done = Math.min(PANEL, patch.done + 30 * dt);
      const to = Math.floor(patch.done);
      const base = patch.habit * PANEL;
      if (ctx && to > from)
        for (let row = patch.row; row < Math.min(this.rows, patch.row + 3); row++)
          this.stampRow(ctx, row, base + from, base + to);
      return patch.done < PANEL;
    });
    if (this.wave >= 0 && ctx) {
      // A new pattern runs down from the needles.
      const from = Math.floor(this.wave);
      this.wave += 95 * dt;
      const to = Math.min(this.rows, Math.floor(this.wave));
      for (let i = to - 1; i >= from; i--) this.stampRow(ctx, this.rows - 1 - i, 0, STITCHES);
      if (to >= this.rows) {
        this.wave = -1;
        this.stamp();
      }
      busy = true;
    }
    spring(this.slide, 0, 130, 13, dt);
    spring(this.swing, 0, 13, 1.5, dt);
    spring(this.ripple, 0, 60, 3.4, dt);
    spring(this.tug, 0, 240, 13, dt);
    spring(this.hand, at, 260, 30, dt);
    for (const s of this.slack) spring(s, 1, 90, 7, dt);
    const moving = [this.slide, this.swing, this.ripple, this.tug, ...this.slack].some(
      (s, i) => Math.abs(s.v) > 0.03 || Math.abs(s.x - (i > 3 ? 1 : 0)) > 0.006,
    );
    return busy || moving || Math.abs(this.hand.x - at) > 0.02 || this.patches.length > 0;
  }

  /* ---------- picture ---------- */

  /** Sideways offset at a height below the needle, both in stitch widths. */
  private sway(y: number) {
    const long = this.rows * ROW + 4;
    const d = clamp(y / long, 0, 1.2);
    return this.swing.x * d ** 1.4 + this.ripple.x * 0.45 * Math.sin(d * 6.2) * Math.min(1, d * 4);
  }

  private paint(time: number) {
    const { ctx, st, dpr } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);
    // From here one unit is one stitch and the needle lies on y = 0.
    ctx.setTransform(dpr * st, 0, 0, dpr * st, dpr * this.left, dpr * this.needle);
    const top = LOOP + ROW * (1 + this.slide.x) + this.tug.x * 0.12;
    this.paintTassels(top);
    this.paintCloth(top);
    this.paintOpenRow(top);
    this.paintNeedle(-2.8, 0, STITCHES + 1.6, 0, true);
    this.paintLoops(top);
    this.paintHand(time);
    this.paintStrands();
  }

  private paintCloth(top: number) {
    const { ctx } = this;
    if (!this.rows) return;
    const size = this.st * this.dpr;
    const wide = this.cloth.width / size;
    const slice = (from: number, tall: number, shadow: boolean) => {
      const y = top + from;
      const x = this.sway(y) - 1;
      if (shadow) ctx.fillRect(x + 1.6, y + 0.9, STITCHES, tall + 0.05);
      else
        ctx.drawImage(
          this.cloth,
          0,
          (from + 1) * size,
          this.cloth.width,
          tall * size,
          x,
          y,
          wide,
          tall + 0.02,
        );
    };
    const total = this.rows * ROW;
    ctx.fillStyle = this.needleColours[3];
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < this.rows; i++) slice(i * ROW, ROW, true);
    ctx.globalAlpha = 1;
    slice(-0.5, 0.5, false);
    for (let i = 0; i < this.rows; i++) slice(i * ROW, ROW, false);
    slice(total, 0.6, false);
    // Two soft folds and rolled edges.
    const light = ctx.createLinearGradient(0, 0, STITCHES, 0);
    const lean = this.ripple.x * 0.02;
    const stops: [number, number][] = [
      [0, 0.26],
      [0.03, 0.05],
      [0.2 + lean, 0],
      [0.36 + lean, 0.12],
      [0.5 + lean, 0.02],
      [0.72 + lean, 0.1],
      [0.86 + lean, 0],
      [0.97, 0.08],
      [1, 0.3],
    ];
    for (const [at, dark] of stops) light.addColorStop(clamp(at, 0, 1), `rgb(45 8 54 / ${dark})`);
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = light;
    for (let i = 0; i < this.rows; i++) {
      const y = top + i * ROW;
      const x = this.sway(y);
      ctx.translate(x, 0);
      ctx.fillRect(-0.4, y, STITCHES + 0.8, ROW + (i === this.rows - 1 ? 0.6 : 0.02));
      ctx.translate(-x, 0);
    }
    ctx.restore();
  }

  private paintTassels(top: number) {
    const { ctx } = this;
    const y = top + this.rows * ROW;
    const from = this.sway(y);
    const to = this.sway(y + TASSEL) + this.swing.v * -0.02;
    for (let i = 0; i < STITCHES / 2; i++) {
      const x = i * 2 + 1;
      const wool = this.skeins[Math.floor((i * 2) / PANEL)].wool;
      for (const strand of [-1, 1, 0]) {
        const long = TASSEL - Math.abs(strand) * 0.35 - ((i * 5) % 3) * 0.14;
        yarn(ctx, wool, 0.36, (c) => {
          c.moveTo(x + from + strand * 0.12, y);
          c.bezierCurveTo(
            x + from + strand * 0.2,
            y + 1.6,
            x + to + strand * 0.75,
            y + 2.6,
            x + to + strand * 0.55,
            y + long,
          );
        });
      }
    }
  }

  /** The row being knitted now, between the cloth and the needle. */
  private paintOpenRow(top: number) {
    const { ctx, st, dpr } = this;
    const row = this.rows;
    this.panels.forEach((p, h) => {
      for (let c = 0; c < Math.ceil(p.done); c++) {
        const grown = clamp(p.done - c, 0, 1);
        const sprite = this.wool(!p.plain, h, row, c).stitches[(row * 7 + (h * PANEL + c) * 5) % 3];
        const x = h * PANEL + c + 0.5;
        const tall = grown === 1 ? 1 : Math.max(0.05, pop(grown));
        const w = sprite.width / (st * dpr);
        const t = sprite.height / (st * dpr);
        // It grows out of the stitch below, so its foot stays where it is.
        ctx.drawImage(sprite, x - w / 2, top + 0.55 - (0.55 + ROW / 2 + t / 2) * tall, w, t * tall);
      }
    });
  }

  /** The live loops that hold the scarf. */
  private paintLoops(top: number) {
    const under = this.rows - 1;
    for (let c = 0; c < STITCHES; c++) {
      const h = Math.floor(c / PANEL);
      const p = this.panels[h];
      const grown = clamp(p.done - (c % PANEL), 0, 1);
      const x = c + 0.5;
      const loop = (skein: Skein, foot: number, lift: number) =>
        yarn(this.ctx, skein.wool, 0.33, (ctx) => {
          ctx.moveTo(x - 0.24, foot);
          ctx.bezierCurveTo(x - 0.34, foot * 0.4, x - 0.42, -0.5 - lift, x + 0.02, -0.52 - lift);
          ctx.bezierCurveTo(x + 0.2, -0.52 - lift, x + 0.3, -0.4 - lift, x + 0.32, -0.2 - lift);
        });
      if (grown < 1 && under >= 0) {
        // The old loop slips off as the new one comes through it.
        const old = this.wool(this.days[under].marks[h], h, under, c % PANEL);
        this.ctx.globalAlpha = 1;
        if (grown < 0.55) loop(old, top + 0.1, -grown * 0.5);
      }
      if (grown > 0.3) {
        const up = (grown - 0.3) / 0.7;
        const reach = Math.sin(up * Math.PI) * 0.75;
        loop(this.wool(!p.plain, h, this.rows, c % PANEL), top - ROW + 0.1, reach);
      }
    }
  }

  private paintNeedle(x1: number, y1: number, x2: number, y2: number, knob: boolean) {
    const { ctx } = this;
    const [main, dark, light] = this.needleColours;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const long = Math.hypot(x2 - x1, y2 - y1);
    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(angle);
    const body = (inset: number) => {
      ctx.beginPath();
      ctx.moveTo(0, -0.36 + inset);
      ctx.lineTo(long - 1.7, -0.36 + inset);
      ctx.quadraticCurveTo(long, -0.12, long, 0);
      ctx.quadraticCurveTo(long, 0.12, long - 1.7, 0.36 - inset);
      ctx.lineTo(0, 0.36 - inset);
      ctx.closePath();
    };
    const tone = ctx.createLinearGradient(0, -0.36, 0, 0.36);
    tone.addColorStop(0, main);
    tone.addColorStop(0.28, light);
    tone.addColorStop(0.55, main);
    tone.addColorStop(1, dark);
    ctx.fillStyle = tone;
    body(0);
    ctx.fill();
    if (knob) {
      const ball = ctx.createRadialGradient(-0.35, -0.4, 0.1, 0, 0, 1.05);
      ball.addColorStop(0, light);
      ball.addColorStop(0.45, main);
      ball.addColorStop(1, dark);
      ctx.fillStyle = ball;
      ctx.beginPath();
      ctx.arc(0, 0, 0.95, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  }

  /** The second needle: it dips into a loop, picks up the yarn and pulls it through. */
  private paintHand(time: number) {
    const working = this.panels.some((p) => p.done !== p.goal);
    const turn = working ? this.worked * Math.PI * 2 : 0;
    const x = this.hand.x + 0.2 - Math.sin(turn) * 0.35;
    const y = 0.55 - (1 - Math.cos(turn)) * 0.42;
    const reach = Math.min(15, (this.width - this.left) / this.st - 1);
    const lean = 0.2 + Math.sin(turn) * 0.05 + (working ? Math.sin(time * 5) * 0.01 : 0);
    this.paintNeedle(
      x - 1.1 + reach * Math.cos(lean),
      y + 0.25 - reach * Math.sin(lean),
      x - 1.1,
      y + 0.25,
      true,
    );
  }

  /** Yarn from each ball down to the stitch it is feeding. */
  private paintStrands() {
    const box = this.canvas.getBoundingClientRect();
    const balls = this.balls();
    this.panels.forEach((p, h) => {
      const ball = balls[h];
      if (!ball) return;
      const r = ball.getBoundingClientRect();
      const bx = (r.left + r.width * 0.72 - box.left - this.left) / this.st;
      const by = (r.top + r.height * 0.86 - box.top - this.needle) / this.st;
      const tx = h * PANEL + (p.plain ? 0 : Math.max(0.2, p.done - 0.15));
      const loose = clamp(this.slack[h].x, 0.2, 2.2);
      const bow = 2.6 * loose;
      yarn(this.ctx, this.skeins[h].wool, 0.36, (ctx) => {
        ctx.moveTo(bx, by);
        ctx.bezierCurveTo(bx + bow, by + 1.4 * loose, tx + bow * 0.7, -2.6, tx, -0.35);
      });
      (ball.firstElementChild as HTMLElement).style.transform =
        `rotate(${(p.plain ? 0 : p.done) * 26 + this.rows * 40}deg)`;
    });
  }
}
