import type { Extra, Picture } from "./pictures";
import { NOTE } from "./rules";

/** The hoop seen from above: how much of the half width is cloth, and where the squares lie. */
export const INNER = 0.883;
export const SHIFT = 0.9;
export const reach = (size: number) => (size / 2 + SHIFT) * Math.SQRT2 + 0.35;

type P = [number, number];
type Job =
  | { kind: "cross"; i: number; colour: string }
  | { kind: "line"; a: P; b: P; colour: string }
  | { kind: "knot"; at: P; colour: string };
type Seam = { colour: string; a: P; b: P; t: number };

const LINKS = 17;
const mixed = (hex: string, to: number, much: number) => {
  const n = Number.parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (to - v) * much));
  return `rgb(${c.join(" ")})`;
};
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** One thread from a to b, pulled into the cloth at both ends. */
function thread(c: CanvasRenderingContext2D, a: P, b: P, w: number, colour: string, shade = true) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [ux, uy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const line = (o: number, wide: number, style: string) => {
    c.beginPath();
    c.moveTo(a[0] - uy * o, a[1] + ux * o);
    c.lineTo(b[0] - uy * o, b[1] + ux * o);
    c.lineWidth = wide;
    c.strokeStyle = style;
    c.stroke();
  };
  c.save();
  c.lineCap = "round";
  if (shade) {
    c.save();
    c.shadowColor = "rgb(70 45 20 / 55%)";
    c.shadowBlur = w * 0.5;
    c.shadowOffsetX = w * 0.1;
    c.shadowOffsetY = w * 0.24;
    line(0, w * 0.92, mixed(colour, 0, 0.4));
    c.restore();
  }
  line(0, w, mixed(colour, 0, 0.3));
  line(0, w * 0.76, colour);
  // Two strands twisted round each other.
  const step = w * 0.42;
  for (let d = step * 0.4; d < l; d += step) {
    const x = a[0] + ux * d;
    const y = a[1] + uy * d;
    c.beginPath();
    c.moveTo(x - uy * w * 0.36 - ux * w * 0.17, y + ux * w * 0.36 - uy * w * 0.17);
    c.lineTo(x + uy * w * 0.36 + ux * w * 0.17, y - ux * w * 0.36 + uy * w * 0.17);
    c.lineWidth = w * 0.09;
    c.strokeStyle = mixed(colour, 0, 0.36);
    c.globalAlpha = 0.6;
    c.stroke();
  }
  c.globalAlpha = 0.62;
  c.setLineDash([step * 0.62, step * 0.38]);
  line((ux - uy > 0 ? -1 : 1) * w * 0.17, w * 0.2, mixed(colour, 255, 0.5));
  c.restore();
}

function knot(c: CanvasRenderingContext2D, [x, y]: P, r: number, colour: string) {
  c.save();
  c.shadowColor = "rgb(70 45 20 / 55%)";
  c.shadowBlur = r * 0.6;
  c.shadowOffsetY = r * 0.35;
  c.fillStyle = mixed(colour, 0, 0.18);
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
  c.restore();
  c.lineWidth = r * 0.34;
  for (const [k, tone] of [
    [0.72, 0],
    [0.36, 0.3],
  ]) {
    c.strokeStyle = tone ? mixed(colour, 255, tone) : colour;
    c.beginPath();
    c.arc(x, y, r * k, 0.6, 6.4);
    c.stroke();
  }
}

/** Table side of the hoop: linen with a hole at every corner, and two wooden rings. */
export function paintCloth(canvas: HTMLCanvasElement, size: number, back = false) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const d = canvas.width;
  const half = d / 2;
  const inner = half * INNER;
  const cell = inner / reach(size);
  const from = half - (size / 2 - SHIFT) * cell;
  c.clearRect(0, 0, d, d);
  const tile = document.createElement("canvas");
  const t = Math.max(8, Math.round(cell * 2));
  tile.width = t;
  tile.height = t;
  const w = tile.getContext("2d");
  if (!w) return;
  w.fillStyle = back ? "#e6dbc5" : "#f3ebdb";
  w.fillRect(0, 0, t, t);
  // Each square is woven from four threads over and four under.
  const n = 5;
  const s = t / n;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const over = (x + y) % 2;
      w.fillStyle = over ? "rgb(255 253 246 / 46%)" : "rgb(170 140 96 / 9%)";
      w.fillRect(x * s, y * s, s, s);
      w.fillStyle = "rgb(140 110 70 / 13%)";
      if (over) w.fillRect(x * s, (y + 1) * s - s * 0.2, s, s * 0.2);
      else w.fillRect((x + 1) * s - s * 0.2, y * s, s * 0.2, s);
    }
  w.fillStyle = "rgb(96 68 36 / 46%)";
  for (const [x, y] of [
    [0, 0],
    [t, 0],
    [0, t],
    [t, t],
  ]) {
    w.beginPath();
    w.arc(x, y, t * 0.062, 0, 7);
    w.fill();
  }
  const cloth = c.createPattern(tile, "repeat");
  if (!cloth) return;
  cloth.setTransform(new DOMMatrix([cell / t, 0, 0, cell / t, from, from]));
  c.save();
  c.beginPath();
  c.arc(half, half, inner + 2, 0, 7);
  c.clip();
  c.fillStyle = cloth;
  c.fillRect(0, 0, d, d);
  if (!back) {
    // Blue pencil on every fifth thread helps with the counting.
    c.strokeStyle = "rgb(66 110 180 / 50%)";
    c.lineWidth = Math.max(1, cell * 0.035);
    c.setLineDash([cell * 0.16, cell * 0.11]);
    c.beginPath();
    for (const k of size === 10 ? [0, 5, 10] : [0, 4, 8, 12]) {
      c.moveTo(from + k * cell, from);
      c.lineTo(from + k * cell, from + size * cell);
      c.moveTo(from, from + k * cell);
      c.lineTo(from + size * cell, from + k * cell);
    }
    c.stroke();
    c.setLineDash([]);
  }
  const deep = c.createRadialGradient(half, half, inner * 0.8, half, half, inner);
  deep.addColorStop(0, "rgb(110 80 45 / 0%)");
  deep.addColorStop(0.8, "rgb(110 80 45 / 12%)");
  deep.addColorStop(1, "rgb(80 50 25 / 55%)");
  c.fillStyle = deep;
  c.fillRect(0, 0, d, d);
  c.restore();

  const outer = half * 0.955;
  const ring = (a: number, b: number, light: string, mid: string, low: string) => {
    const g = c.createLinearGradient(half - b * 0.7, half - b, half + b * 0.7, half + b);
    g.addColorStop(0, light);
    g.addColorStop(0.45, mid);
    g.addColorStop(1, low);
    c.fillStyle = g;
    c.beginPath();
    c.arc(half, half, b, 0, Math.PI * 2);
    c.moveTo(half + a, half);
    c.arc(half, half, a, 0, Math.PI * 2, true);
    c.fill();
  };
  const split = inner + (outer - inner) * 0.36;
  ring(inner, split, "#d9a767", "#e9c28a", "#f2d3a0");
  ring(split, outer, "#f6dcae", "#e3b679", "#bd854a");
  c.lineWidth = Math.max(1, d * 0.0011);
  for (let i = 0; i < 16; i++) {
    const r = split + (outer - split) * ((i + 0.7) / 16.6);
    const at = i * 2.399;
    c.strokeStyle = `rgb(120 72 28 / ${i % 3 ? 13 : 24}%)`;
    c.beginPath();
    c.arc(half, half, r, at, at + 1.6 + (i % 5) * 0.9);
    c.stroke();
  }
  c.strokeStyle = "rgb(96 54 18 / 55%)";
  c.lineWidth = Math.max(1, d * 0.002);
  c.beginPath();
  c.arc(half, half, split, 0, 7);
  c.stroke();
  // The brass screw that keeps the cloth tight.
  const u = half * 0.034;
  const y = half - outer - u * 0.35;
  const brass = (x: number, top: number, bw: number, bh: number, r: number) => {
    const g = c.createLinearGradient(0, top, 0, top + bh);
    g.addColorStop(0, "#f7e2a0");
    g.addColorStop(0.35, "#dcb352");
    g.addColorStop(1, "#8d6420");
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(x, top, bw, bh, r);
    c.fill();
  };
  c.save();
  c.shadowColor = "rgb(50 30 10 / 45%)";
  c.shadowBlur = u * 0.8;
  c.shadowOffsetY = u * 0.4;
  brass(half - u * 2.5, y + u * 0.42, u * 5.6, u * 0.62, u * 0.2);
  brass(half - u * 1.7, y - u * 0.2, u * 1.1, u * 2.3, u * 0.25);
  brass(half + u * 0.6, y - u * 0.2, u * 1.1, u * 2.3, u * 0.25);
  brass(half + u * 2.6, y - u * 0.35, u * 1.5, u * 2.1, u * 0.35);
  c.restore();
}

/** The other side: straight bars, threads carried across, knots and loose ends. */
export function paintBack(canvas: HTMLCanvasElement, p: Picture, cells: number[]) {
  paintCloth(canvas, p.size, true);
  const c = canvas.getContext("2d");
  if (!c) return;
  const half = canvas.width / 2;
  const cell = (half * INNER) / reach(p.size);
  const top = half - (p.size / 2 - SHIFT) * cell;
  const at = (x: number, y: number): P => [2 * half - top - x * cell, top + y * cell];
  const odd = (i: number) => ((i * 7919) % 97) / 97;
  p.threads.forEach(({ colour }, k) => {
    let last: P | null = null;
    cells.forEach((v, i) => {
      if (v !== k + 1) return;
      const x = i % p.size;
      const y = Math.floor(i / p.size);
      const lean = (odd(i) - 0.5) * 0.16;
      if (last && Math.hypot(last[0] - x, last[1] - y) > 1.2)
        thread(c, at(last[0] + 1, last[1] + 0.9), at(x + 0.1, y + 0.2), cell * 0.15, colour);
      thread(c, at(x + 0.05, y + 0.04), at(x + 0.05 + lean, y + 0.96), cell * 0.23, colour);
      thread(c, at(x + 0.95, y + 0.04), at(x + 0.95 - lean, y + 0.96), cell * 0.23, colour);
      if (!last || odd(i) > 0.86) {
        const [sx, sy] = [x + 0.5, y + 0.5];
        thread(c, at(sx, sy), at(sx + 0.9 + odd(i), sy + 0.7 - odd(i + 3)), cell * 0.12, colour);
        knot(c, at(sx, sy), cell * 0.2, colour);
      }
      last = [x, y];
    });
  });
  for (const e of p.extras)
    for (let i = 1; i < (e.path?.length ?? 0); i += 2) {
      const [a, b] = [e.path?.[i - 1], e.path?.[i]];
      if (a && b) thread(c, at(a[0], a[1]), at(b[0], b[1]), cell * 0.13, e.colour);
    }
}

export type Needle = ReturnType<typeof needle>;

/** Stitches, thread and needle on the front. Squares go in at once, the needle catches up. */
export function needle(canvas: HTMLCanvasElement, still: boolean) {
  const c = canvas.getContext("2d");
  let picture: Picture | null = null;
  let size = 10;
  let cell = 40;
  let from = 0;
  let colour = "#000";
  let sewn: { colour: string; t: number; note?: boolean }[] = [];
  let going: { i: number; colour: string; t: number }[] = [];
  let seams: Seam[] = [];
  let knots: { at: P; colour: string; r: number; t: number }[] = [];
  let jobs: Job[] = [];
  let t = 0;
  let hand: P | null = null;
  let tip: P = [12, 5];
  let tilt = 0;
  let last: P | null = null;
  let done: (() => void) | null = null;
  let hidden = false;
  let frame = 0;
  let before = 0;
  let calm = 0;
  const rope = Array.from({ length: LINKS }, (_, i) => ({
    x: 9 + i * 0.2,
    y: 7,
    ox: 9 + i * 0.2,
    oy: 7,
  }));
  const legs = new Map<string, [HTMLCanvasElement, HTMLCanvasElement]>();

  const leg = (col: string) => {
    let two = legs.get(col);
    if (!two) {
      const s = Math.ceil(cell * 1.6);
      const make = (flip: number) => {
        const k = document.createElement("canvas");
        k.width = s;
        k.height = s;
        const q = k.getContext("2d");
        const e = cell * 0.4;
        if (q)
          thread(q, [s / 2 - e, s / 2 - e * flip], [s / 2 + e, s / 2 + e * flip], cell * 0.29, col);
        return k;
      };
      two = [make(1), make(-1)];
      legs.set(col, two);
    }
    return two;
  };
  const px = ([x, y]: P): P => [from + x * cell, from + y * cell];

  const cross = (i: number, col: string, k: number, pull = 1, alpha = 1) => {
    if (!c) return;
    const two = leg(col);
    const [x, y] = px([(i % size) + 0.5, Math.floor(i / size) + 0.5]);
    const s = two[0].width;
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.scale(pull, pull);
    [Math.min(1, k / 0.45), Math.max(0, (k - 0.55) / 0.45)].forEach((part, j) => {
      if (part <= 0) return;
      c.save();
      if (part < 1) {
        // The leg grows out of its hole: cut across the thread.
        const side = j ? -1 : 1;
        const cut = -cell * 0.62 + ease(part) * cell * 1.24;
        c.rotate((side * Math.PI) / 4 + (j ? Math.PI : 0));
        c.beginPath();
        c.rect(-cell, -cell, cell + cut, cell * 2);
        c.clip();
        c.rotate((-side * Math.PI) / 4 - (j ? Math.PI : 0));
      }
      c.drawImage(two[j], -s / 2, -s / 2);
      c.restore();
    });
    c.restore();
  };

  const head = (job: Job, k: number): P => {
    if (job.kind === "line") return mix(job.a, job.b, ease(k));
    if (job.kind === "knot")
      return [job.at[0] + Math.cos(k * 9) * 0.2, job.at[1] + Math.sin(k * 9) * 0.2];
    const x = job.i % size;
    const y = Math.floor(job.i / size);
    if (k < 0.45) return mix([x, y], [x + 1, y + 1], ease(k / 0.45));
    if (k < 0.55) return mix([x + 1, y + 1], [x + 1, y], (k - 0.45) / 0.1);
    return mix([x + 1, y], [x, y + 1], ease((k - 0.55) / 0.45));
  };
  const LONG = 2.5;
  const eye = (): P => [
    tip[0] + Math.cos(tilt) * LONG * 0.93,
    tip[1] + Math.sin(tilt) * LONG * 0.93,
  ];

  const paint = () => {
    if (!c) return;
    c.clearRect(0, 0, canvas.width, canvas.height);
    sewn.forEach((s, i) => {
      if (!s) return;
      if (s.note) {
        const [x, y] = px([(i % size) + 0.5, Math.floor(i / size) + 0.5]);
        const r = cell * 0.17 * Math.min(1, s.t * 1.4);
        c.strokeStyle = "rgb(66 110 180 / 85%)";
        c.lineWidth = cell * 0.075;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(x - r, y - r);
        c.lineTo(x + r, y + r);
        c.moveTo(x + r, y - r);
        c.lineTo(x - r, y + r);
        c.stroke();
      } else if (s.t > 0) {
        // Pulled tight at the end, then it lets go a little.
        const k = Math.max(0, s.t - 1);
        cross(i, s.colour, Math.min(1, s.t), 1 - 0.13 * Math.sin(Math.min(1, k) * Math.PI));
      }
    });
    for (const g of going) cross(g.i, g.colour, 1, 1 + g.t * 0.25, 1 - g.t);
    for (const s of seams)
      if (s.t > 0) thread(c, px(s.a), px(mix(s.a, s.b, ease(s.t))), cell * 0.15, s.colour);
    for (const k of knots) if (k.t > 0) knot(c, px(k.at), cell * k.r * k.t, k.colour);
    if (hidden) return;
    const w = cell * 0.13;
    const along = (dx: number, dy: number) => {
      c.beginPath();
      c.moveTo(...px([rope[0].x + dx, rope[0].y + dy]));
      for (let i = 1; i < LINKS - 1; i++) {
        const [a, b] = [rope[i], rope[i + 1]];
        c.quadraticCurveTo(
          ...px([a.x + dx, a.y + dy]),
          ...px([(a.x + b.x) / 2 + dx, (a.y + b.y) / 2 + dy]),
        );
      }
      c.lineTo(...px([rope[LINKS - 1].x + dx, rope[LINKS - 1].y + dy]));
      c.stroke();
    };
    c.lineCap = "round";
    c.lineJoin = "round";
    c.strokeStyle = "rgb(70 45 20 / 24%)";
    c.lineWidth = w * 1.2;
    along(0.09, 0.17);
    c.strokeStyle = mixed(colour, 0, 0.32);
    c.lineWidth = w;
    along(0, 0);
    c.strokeStyle = colour;
    c.lineWidth = w * 0.66;
    along(0, 0);
    c.strokeStyle = mixed(colour, 255, 0.4);
    c.lineWidth = w * 0.2;
    along(-0.018, -0.022);

    const steel = (dx: number, dy: number, fill: string | CanvasGradient) => {
      c.save();
      c.translate(...px([tip[0] + dx, tip[1] + dy]));
      c.rotate(tilt);
      c.fillStyle = fill;
      const l = LONG * cell;
      const r = cell * 0.075;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(l * 0.25, -r, l * 0.8, -r);
      c.quadraticCurveTo(l * 0.93, -r * 1.7, l, 0);
      c.quadraticCurveTo(l * 0.93, r * 1.7, l * 0.8, r);
      c.quadraticCurveTo(l * 0.25, r, 0, 0);
      c.roundRect(l * 0.86, -r * 0.42, l * 0.1, r * 0.84, r * 0.4);
      c.fill("evenodd");
      c.restore();
    };
    steel(0.1, 0.2, "rgb(70 45 20 / 26%)");
    const g = c.createLinearGradient(0, -cell * 0.09, 0, cell * 0.09);
    g.addColorStop(0, "#8b94a4");
    g.addColorStop(0.35, "#ffffff");
    g.addColorStop(0.6, "#c3cad5");
    g.addColorStop(1, "#6d7688");
    steel(0, 0, g);
  };

  const finishAll = () => {
    for (const s of sewn) if (s) s.t = 2;
    for (const s of seams) s.t = 1;
    for (const k of knots) k.t = 1;
    jobs = [];
    going = [];
  };

  const step = (now: number) => {
    const dt = Math.min(0.034, (now - (before || now - 16)) / 1000);
    before = now;
    let busy = false;
    if (jobs.length) {
      busy = true;
      const job = jobs[0];
      // A long queue is sewn faster, so the needle never falls far behind the hand.
      const rush = job.kind === "cross" ? 0.23 / (1 + Math.max(0, jobs.length - 2) * 0.35) : 0.1;
      t += dt / Math.max(0.035, rush);
      const k = Math.min(1, t);
      if (job.kind === "cross") {
        const s = sewn[job.i];
        if (s) s.t = k;
      } else if (job.kind === "line") {
        const s = seams.find((q) => q.a === job.a && q.b === job.b);
        if (s) s.t = k;
      } else {
        const s = knots.find((q) => q.at === job.at);
        if (s) s.t = k;
      }
      colour = job.colour;
      if (t >= 1) {
        last = head(job, 1);
        jobs.shift();
        t = 0;
        if (!jobs.length && done) {
          const end = done;
          done = null;
          end();
        }
      }
    }
    for (const s of sewn)
      if (s && ((s.t >= 1 && s.t < 2) || (s.note && s.t < 1))) {
        s.t = Math.min(2, s.t + dt * 5);
        busy = true;
      }
    going = going.filter((g) => {
      g.t += dt * 6;
      return g.t < 1;
    });
    if (going.length) busy = true;

    const park: P = [size + 0.75, size * 0.62];
    const goal = jobs.length ? head(jobs[0], t) : (hand ?? park);
    const pace = 1 - Math.exp(-dt * (jobs.length ? 48 : 20));
    const [vx, vy] = [(goal[0] - tip[0]) * pace, (goal[1] - tip[1]) * pace];
    tip = [tip[0] + vx, tip[1] + vy];
    const lean = -0.85 + Math.max(-0.35, Math.min(0.35, (vx - vy) * 0.5));
    tilt += (lean - tilt) * (1 - Math.exp(-dt * 12));

    const end = eye();
    const away = last ? Math.hypot(end[0] - last[0], end[1] - last[1]) : 0;
    const link = Math.max(last ? 4.2 : 4.6, away * 1.06) / (LINKS - 1);
    let stir = Math.hypot(vx, vy);
    for (const p of rope) {
      const [mx, my] = [(p.x - p.ox) * 0.86, (p.y - p.oy) * 0.86];
      p.ox = p.x;
      p.oy = p.y;
      p.x += mx;
      p.y += my;
    }
    for (let n = 0; n < 14; n++) {
      const tail = rope[LINKS - 1];
      [tail.x, tail.y] = end;
      if (last) [rope[0].x, rope[0].y] = last;
      for (let i = 1; i < LINKS; i++) {
        const [a, b] = [rope[i - 1], rope[i]];
        const d = Math.hypot(b.x - a.x, b.y - a.y) || 0.001;
        const f = ((d - link) / d) * 0.5;
        a.x += (b.x - a.x) * f;
        a.y += (b.y - a.y) * f;
        b.x -= (b.x - a.x) * f;
        b.y -= (b.y - a.y) * f;
      }
    }
    [rope[LINKS - 1].x, rope[LINKS - 1].y] = end;
    if (last) [rope[0].x, rope[0].y] = last;
    for (const p of rope) stir = Math.max(stir, Math.hypot(p.x - p.ox, p.y - p.oy));
    calm = busy || stir > 0.004 ? 0 : calm + 1;
    paint();
    frame = calm > 8 ? 0 : requestAnimationFrame(step);
  };
  const wake = () => {
    calm = 0;
    if (frame || document.hidden) return;
    if (still) {
      const end = done;
      finishAll();
      done = null;
      tip = hand ?? [size + 0.75, size * 0.62];
      tilt = -0.85;
      const e = eye();
      rope.forEach((p, i) => {
        const k = 1 - i / (LINKS - 1);
        p.x = e[0] - Math.sin(k * 3) * 0.7;
        p.y = e[1] + k * 3.4;
      });
      paint();
      end?.();
      return;
    }
    before = 0;
    frame = requestAnimationFrame(step);
  };

  return {
    /** A new picture, or a new width of the hoop. */
    open(p: Picture, cells: number[], thread: string, whole: boolean) {
      const other = p !== picture;
      picture = p;
      size = p.size;
      const half = canvas.width / 2;
      cell = (half * INNER) / reach(size);
      from = half - (size / 2 - SHIFT) * cell;
      legs.clear();
      if (other) {
        jobs = [];
        t = 0;
        done = null;
        last = null;
        going = [];
        tip = [size + 0.75, size * 0.62];
        const e = eye();
        rope.forEach((q, i) => {
          const k = 1 - i / (LINKS - 1);
          q.x = q.ox = e[0] - Math.sin(k * 3.4) * 1.1;
          q.y = q.oy = e[1] + k * 3.6;
        });
        seams = [];
        knots = [];
        sewn = [];
        cells.forEach((v, i) => {
          if (v)
            sewn[i] = { colour: v === NOTE ? "" : p.threads[v - 1].colour, t: 2, note: v === NOTE };
        });
        if (whole) {
          this.extras(p.extras);
          finishAll();
        }
      }
      if (!jobs.length) colour = thread;
      paint();
      wake();
    },
    extras(list: Extra[]) {
      for (const e of list) {
        if (e.knot) {
          knots.push({ at: e.knot, colour: e.colour, r: e.big ?? 0.2, t: 0 });
          jobs.push({ kind: "knot", at: e.knot, colour: e.colour });
        }
        for (let i = 1; i < (e.path?.length ?? 0); i++) {
          const [a, b] = [e.path?.[i - 1], e.path?.[i]];
          if (!a || !b) continue;
          seams.push({ a, b, colour: e.colour, t: 0 });
          jobs.push({ kind: "line", a, b, colour: e.colour });
        }
      }
    },
    set(i: number, v: number) {
      const was = sewn[i];
      if (was && !was.note && was.t > 0) going.push({ i, colour: was.colour, t: 0 });
      jobs = jobs.filter((j, n) => {
        if (j.kind !== "cross" || j.i !== i) return true;
        if (!n) t = 0;
        return false;
      });
      delete sewn[i];
      if (v === NOTE) sewn[i] = { colour: "", t: 0, note: true };
      else if (v && picture) {
        const col = picture.threads[v - 1].colour;
        sewn[i] = { colour: col, t: 0 };
        jobs.push({ kind: "cross", i, colour: col });
      }
      wake();
    },
    thread(col: string) {
      if (col !== colour) last = null;
      if (!jobs.length) colour = col;
      wake();
    },
    hand(to: P | null) {
      hand = to;
      wake();
    },
    finish(end: () => void) {
      if (picture) this.extras(picture.extras);
      done = end;
      wake();
    },
    hide(v: boolean) {
      hidden = v;
      paint();
      if (!v) wake();
    },
    wake,
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
