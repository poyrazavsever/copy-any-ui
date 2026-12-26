import { dateOf, days, incidents, now, services } from "./data";

/*
 * The drum. Paper runs around an upright cylinder, five pens stand still and draw one service each.
 * Ninety days are on the paper already; from "now" on, the needles write for real: each is a weight
 * on a spring, and whatever it does ends up in ink.
 */

export type Moment = { day: number; live: boolean; incident?: string };

type Burst = { id: string; row: number; from: number; long: number; high: number };

const steps = 2; // samples per pixel of paper
const speed = 11; // pixels of paper per second

/** Always the same rough line for the same place. */
const rough = (x: number) => {
  const s = Math.sin(x * 127.1) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
};
const calm = (x: number, row: number) => {
  const i = Math.floor(x);
  const t = x - i;
  const soft = t * t * (3 - 2 * t);
  const k = row * 971;
  return rough(i + k) * (1 - soft) + rough(i + 1 + k) * soft;
};
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

export class Drum {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private perDay = 84;
  private lane = 58;
  private high = 1;
  private past: Float32Array[] = [];
  private bursts: Burst[] = [];
  private written: number[][] = services.map(() => []);
  private run = 0;

  private at = 0; // the place on the paper under the pens
  private goal?: number;
  private following = true;
  private pull = 3.4;
  private held = false;

  private pens = services.map(() => ({ y: 0, v: 0, shake: 0, sv: 0 }));
  private swell = new Map<string, number>();
  private told = "";
  private awake = 0;
  private seen = false;
  private frame = 0;
  private last = 0;
  private colors: Record<string, string> = {};
  private font = "";
  private size: ResizeObserver;
  private watch: IntersectionObserver;

  constructor(
    private canvas: HTMLCanvasElement,
    private still: boolean,
    private tell: (m: Moment) => void,
  ) {
    this.ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
    const css = getComputedStyle(canvas);
    for (const name of ["paper", "paper-side", "rule", "fg", "muted", "accent"])
      this.colors[name] = css.getPropertyValue(`--sec-${name}`).trim();
    this.font = css.getPropertyValue("--font-mono").trim();
    document.fonts.load(`13px ${this.font}`).then(() => this.wake());
    this.size = new ResizeObserver(() => this.fit());
    this.size.observe(canvas);
    this.watch = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      this.wake();
    });
    this.watch.observe(canvas);
    document.addEventListener("visibilitychange", this.look);
    this.fit();
    this.at = this.end;
  }

  close() {
    cancelAnimationFrame(this.frame);
    this.size.disconnect();
    this.watch.disconnect();
    document.removeEventListener("visibilitychange", this.look);
  }

  private get history() {
    return now * this.perDay;
  }
  private get end() {
    return this.history + this.run;
  }
  get penAt() {
    return this.w * (this.w < 700 ? 0.7 : 0.58);
  }
  private get arm() {
    return this.w < 700 ? 74 : 118;
  }

  private fit() {
    const box = this.canvas.getBoundingClientRect();
    if (!box.width) return;
    const day = this.day();
    [this.w, this.h] = [box.width, box.height];
    const dpr = Math.min(2, devicePixelRatio);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // A bit more than a week fits to the left of the pens at every width.
    this.perDay = Math.min(84, (this.penAt - 62) / 7.6);
    this.lane = (this.h - 124) / 4.5;
    this.high = this.lane / 58;
    this.ink();
    if (!this.following) this.at = day * this.perDay;
    else this.at = this.end;
    if (this.goal !== undefined) this.goal = clamp(this.goal, 0, this.end);
    this.draw();
    this.wake();
  }

  /** Writes the ninety days once, so that turning the drum only has to read them. */
  private ink() {
    const count = Math.ceil(this.history * steps) + 1;
    this.bursts = incidents.map((i) => ({
      id: i.id,
      row: services.indexOf(i.service),
      from: i.at * this.perDay,
      long: 13 + Math.sqrt(i.minutes) * 2.7,
      high: 34 + Math.sqrt(i.minutes) * 8,
    }));
    this.past = services.map((_, row) => {
      const line = new Float32Array(count);
      for (let k = 0; k < count; k++) line[k] = calm((k / steps) * 0.36, row) * 1.1;
      for (const b of this.bursts) {
        if (b.row !== row) continue;
        for (let k = Math.floor(b.from * steps); k < count; k++) {
          const d = k / steps - b.from;
          const fade = (1 - Math.exp(-d / 2.4)) * Math.exp(-d / b.long);
          if (d > b.long && fade < 0.01) break;
          const wave =
            Math.sin(d * 1.15 + b.row) * 0.62 +
            Math.sin(d * 0.71 + 2) * 0.3 +
            Math.sin(d * 1.9) * 0.26;
          line[k] += wave * b.high * fade * (0.82 + 0.36 * calm(d * 0.22, row + 40));
        }
      }
      return line;
    });
  }

  private value(row: number, p: number) {
    const past = this.past[row];
    const k = p * steps;
    if (p < this.history) {
      if (k < 0) return calm(p * 0.36, row) * 1.1;
      const i = Math.min(past.length - 2, Math.floor(k));
      let y = past[i] + (past[i + 1] - past[i]) * (k - i);
      for (const b of this.bursts)
        if (b.row === row && p > b.from && p < b.from + b.long * 6)
          y *= 0.72 + 0.5 * (this.swell.get(b.id) ?? 0);
      return y;
    }
    const line = this.written[row];
    const i = (p - this.history) * steps;
    const j = Math.floor(i);
    if (j >= line.length - 1) return line.length ? line[line.length - 1] : this.pens[row].y;
    return line[j] + (line[j + 1] - line[j]) * (i - j);
  }

  day() {
    return this.perDay ? Math.min(now, this.at / this.perDay) : now;
  }

  // ---- hands ----

  private look = () => this.wake();
  /** Somebody is here: the paper keeps running for another half minute. */
  wake = () => {
    this.awake = performance.now() + 30_000;
    if (!this.frame && this.seen && !document.hidden) {
      this.last = 0;
      this.frame = requestAnimationFrame(this.tick);
    }
  };
  grab() {
    this.held = true;
    this.goal = undefined;
    this.wake();
  }
  drag(dx: number) {
    this.following = false;
    this.at = clamp(this.at - dx, 0, this.end);
    this.wake();
  }
  release(v: number) {
    this.held = false;
    if (this.following) return;
    this.pull = 4.2;
    this.settle(this.at - (this.still ? 0 : v * 0.24));
  }
  /** Stops where the paper would stop, or at the trouble right next to it. */
  private settle(place: number) {
    const near = this.bursts.find((b) => Math.abs(b.from + 5 - place) < this.perDay * 0.62);
    this.goal = clamp(near ? near.from + 5 : place, 0, this.end);
    if (this.goal > this.end - 14) this.toNow();
    this.wake();
  }
  toDay(day: number, exact = false) {
    this.following = false;
    this.pull = exact ? 9 : 3.1;
    if (exact) this.goal = clamp(day * this.perDay, 0, this.end);
    else this.settle(day * this.perDay);
    if (day >= now - 0.02) this.toNow();
    this.wake();
  }
  toNow() {
    this.goal = this.end;
    this.following = true;
    this.wake();
  }
  /** A knock. The nearest needle feels it most, and if it is writing, it shows. */
  knock(y: number, force = 1) {
    if (this.still) return;
    this.pens.forEach((pen, row) => {
      const far = Math.abs(y - this.rowAt(row)) / this.lane;
      const hit = force * (330 / (1 + far * 1.6)) * (row % 2 ? -1 : 1);
      pen.v += hit * 1.6;
      pen.sv += hit;
    });
    this.wake();
  }

  // ---- time ----

  private tick = (time: number) => {
    this.frame = 0;
    if (!this.seen || document.hidden) return;
    const dt = this.last ? Math.min(0.05, (time - this.last) / 1000) : 0.016;
    this.last = time;
    let busy = this.held;

    const rolling = !this.still && time < this.awake && this.run < 1400;
    if (rolling) {
      const parts = 6;
      for (let n = 0; n < parts; n++) {
        const step = dt / parts;
        this.run += speed * step;
        this.pens.forEach((pen, row) => {
          const push = calm(this.run * 0.36, row + 9) * 1.1;
          pen.v += ((push - pen.y) * 330 - pen.v * 4.6) * step;
          pen.y = clamp(pen.y + pen.v * step, -this.lane * 0.95, this.lane * 0.95);
          const line = this.written[row];
          while (line.length < this.run * steps) line.push(pen.y);
        });
      }
      busy = true;
    }
    for (const pen of this.pens) {
      pen.sv += (-pen.shake * 330 - pen.sv * 5) * dt;
      pen.shake += pen.sv * dt;
      if (Math.abs(pen.shake) + Math.abs(pen.sv) > 0.05) busy = true;
      else pen.shake = pen.sv = 0;
    }
    if (this.goal !== undefined && !this.held) {
      if (this.following) this.goal = this.end;
      const gap = this.goal - this.at;
      this.at += this.still ? gap : gap * (1 - Math.exp(-this.pull * dt));
      if (this.following && rolling) this.at = Math.min(this.goal, this.at + speed * dt);
      if (Math.abs(this.goal - this.at) < 0.3) {
        this.at = this.goal;
        this.goal = undefined;
      }
      busy = true;
    } else if (this.following) this.at = this.end;

    const here = this.bursts.find((b) => Math.abs(b.from + 5 - this.at) < this.perDay * 0.3);
    for (const b of this.bursts) {
      const old = this.swell.get(b.id) ?? 0;
      const want = b === here ? 1 : 0;
      const next = this.still ? want : old + (want - old) * (1 - Math.exp(-7 * dt));
      this.swell.set(b.id, Math.abs(next - want) < 0.004 ? want : next);
      if (next !== want) busy = true;
    }
    const live = this.following && this.end - this.at < 12;
    const told = `${Math.floor(this.day() * 4)} ${live} ${here?.id}`;
    if (told !== this.told) {
      this.told = told;
      this.tell({ day: this.day(), live, incident: here?.id });
    }
    this.draw();
    if (busy) this.frame = requestAnimationFrame(this.tick);
  };

  // ---- drawing ----

  private rowAt = (row: number) => 70 + this.lane * (row + 0.35);

  private draw() {
    const { ctx, w, h, colors: c } = this;
    if (!w) return;
    const radius = w * 0.545;
    const middle = w / 2;
    const bend = Math.min(26, w * 0.02 + 6);
    const angle = (x: number) => Math.asin(clamp((x - middle) / radius, -1, 1));
    // Seen from a little above, so every level line sags towards the eye.
    const sag = (x: number) => bend * (Math.cos(angle(x)) - 1);
    const pen = this.penAt;
    const base = this.at - radius * angle(pen);
    const place = (x: number) => base + radius * angle(x);
    const screen = (p: number) => middle + radius * Math.sin((p - base) / radius);
    const level = (y: number, from = 0, to = w) => {
      for (let x = from; x < to + 12; x += 12) {
        const at = Math.min(x, to);
        if (x === from) ctx.moveTo(at, y + sag(at));
        else ctx.lineTo(at, y + sag(at));
      }
    };
    const [top, foot] = [26, h - 14];
    ctx.clearRect(0, 0, w, h);

    const shade = ctx.createLinearGradient(0, 0, w, 0);
    shade.addColorStop(0, c["paper-side"]);
    shade.addColorStop(0.2, c.paper);
    shade.addColorStop(0.72, c.paper);
    shade.addColorStop(1, c["paper-side"]);
    ctx.fillStyle = shade;
    ctx.beginPath();
    level(top);
    for (let x = w; x > -12; x -= 12) ctx.lineTo(Math.max(0, x), foot + sag(Math.max(0, x)));
    ctx.fill();

    // Ruling: one line a day, stronger on Mondays.
    ctx.lineWidth = 1;
    ctx.strokeStyle = c.rule;
    ctx.beginPath();
    for (let row = 0; row < 5; row++) level(this.rowAt(row));
    ctx.stroke();
    const [a, b] = [Math.floor(place(0) / this.perDay), Math.ceil(place(w) / this.perDay)];
    ctx.font = `13px ${this.font}`;
    for (let d = a; d <= b; d++) {
      const p = d * this.perDay;
      const x = screen(p);
      const monday = ((d % 7) + 7) % 7 === 0;
      ctx.globalAlpha = monday ? 1 : 0.5;
      ctx.beginPath();
      ctx.moveTo(x, top + sag(x) + (monday ? 0 : 34));
      ctx.lineTo(x, foot + sag(x));
      ctx.stroke();
      if (monday && d < days) {
        const date = dateOf(d);
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.muted;
        ctx.translate(x, top + sag(x) + 22);
        ctx.scale(Math.max(0.05, Math.cos((p - base) / radius)), 1);
        ctx.fillText(`${date.day} ${date.month.slice(0, 3)}`, 8, 0);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;

    // Ink. Nothing is written yet to the right of the newest point.
    ctx.lineJoin = "round";
    const last = Math.min(w, this.end < place(w) ? screen(this.end) : w);
    const trace = (row: number, from: number, to: number) => {
      ctx.beginPath();
      const y0 = this.rowAt(row);
      for (let x = from; x <= to; x += 0.5) {
        const y = y0 + sag(x) + this.value(row, place(x)) * this.high;
        if (x === from) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    };
    ctx.strokeStyle = c.fg;
    ctx.lineWidth = 1.25;
    for (let row = 0; row < 5; row++) {
      trace(row, 0, last);
      ctx.stroke();
    }
    ctx.strokeStyle = c.accent;
    for (const burst of this.bursts) {
      const near = this.swell.get(burst.id) ?? 0;
      if (near < 0.01) continue;
      ctx.globalAlpha = near;
      ctx.lineWidth = 1.25 + near * 0.5;
      trace(
        burst.row,
        Math.max(0, screen(burst.from)),
        Math.min(last, screen(burst.from + burst.long * 5)),
      );
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // The two rings that hold the paper.
    ctx.strokeStyle = c.fg;
    ctx.lineWidth = 5;
    ctx.beginPath();
    level(top);
    level(foot);
    ctx.stroke();

    this.needles(pen, sag(pen));
  }

  private needles(x: number, drop: number) {
    const { ctx, colors: c, arm } = this;
    const post = x + arm;
    ctx.lineCap = "round";
    // The post stands in front of the drum and throws a thin shadow on it.
    ctx.strokeStyle = c.fg;
    ctx.globalAlpha = 0.1;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(post + 9, 34);
    ctx.lineTo(post + 9, this.h - 20);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(post, 10);
    ctx.lineTo(post, this.h - 2);
    ctx.stroke();
    this.pens.forEach((pen, row) => {
      const y0 = this.rowAt(row) + drop;
      const writing = this.following && this.goal === undefined;
      const lift = writing ? pen.y : this.value(row, this.at) + pen.shake;
      const y = clamp(lift * this.high, -arm * 0.9, arm * 0.9);
      const tip = post - Math.sqrt(arm * arm - y * y);
      ctx.strokeStyle = c.fg;
      ctx.globalAlpha = 0.13;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tip + 3, y0 + y + 3);
      ctx.lineTo(post + 5, y0 + 9);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.accent;
      ctx.fillStyle = c.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tip + 9, y0 + y * (1 - 9 / arm));
      ctx.lineTo(post + 14, y0 - y * (14 / arm));
      ctx.stroke();
      // The nib.
      const a = Math.atan2(-y, post - tip);
      ctx.save();
      ctx.translate(tip, y0 + y);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(-0.5, 0);
      ctx.lineTo(13, -3.6);
      ctx.lineTo(13, 3.6);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = c.fg;
      ctx.beginPath();
      ctx.arc(post, y0, 6.5, 0, 7);
      ctx.fill();
      ctx.fillStyle = c.paper;
      ctx.beginPath();
      ctx.arc(post, y0, 2, 0, 7);
      ctx.fill();
    });
  }

  /** Where the names of the rows belong, in pixels from the top. */
  rows() {
    return services.map((_, row) => this.rowAt(row));
  }
}
