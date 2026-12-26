import {
  almucantar,
  DAYS,
  EDGE,
  ecliptic,
  figures,
  HORIZON,
  LAT,
  milky,
  months,
  RAD,
  sidereal,
  stars,
  where,
} from "./sky";

export type Ink = {
  disc: string;
  up: string;
  day: string;
  line: string;
  star: string;
  accent: string;
  display: string;
  body: string;
};

export type Scene = {
  t: number;
  /** Nights moved on at the same hour, while the year is being turned. */
  drift: number;
  /** Radius of the equator, and the pole, in CSS pixels. */
  u: number;
  x: number;
  y: number;
  /** Where the index mark sits, in degrees from straight down, turning to the right. */
  mark: number;
  light: number;
  drawn: number[];
  lit: number[];
  /** How far each name has faded in, and the milliseconds since the last frame. */
  seen: Map<string, number>;
  dt: number;
  small: boolean;
};

export const HOUR = EDGE + 0.12;
export const YEAR = EDGE + 0.27;
const TAU = Math.PI * 2;
const month: { name: string; from: number; days: number }[] = [];
for (const [name, days] of months) {
  const last = month.at(-1);
  month.push({ name, days, from: last ? last.from + last.days : 0 });
}

const winds = [
  ["East", 90],
  ["South", 180],
  ["West", 270],
  ["North", 0],
].map(([name, az]) => {
  const a = Number(az) * RAD;
  const p = LAT * RAD;
  const dec = Math.asin(Math.cos(p) * Math.cos(a));
  const h = Math.atan2(-Math.sin(a), -Math.sin(p) * Math.cos(a));
  const r = Math.tan((Math.PI / 2 - dec) / 2);
  return { name: String(name), x: r * Math.sin(h), y: r * Math.cos(h) };
});

/** Draws one frame. Answers whether all names have settled. */
export function draw(c: CanvasRenderingContext2D, ink: Ink, v: Scene) {
  const { u } = v;
  const lst = sidereal(v.t, v.drift);
  const cos = Math.cos(lst * RAD);
  const sin = Math.sin(lst * RAD);
  const night = 1 - v.light;
  const ring = (r: number, x = 0, y = 0) => {
    c.moveTo((x + r) * u, y * u);
    c.arc(x * u, y * u, r * u, 0, TAU);
  };
  const at = (p: { x: number; y: number }) => [
    (p.x * cos + p.y * sin) * u,
    (p.y * cos - p.x * sin) * u,
  ];

  c.save();
  c.translate(v.x, v.y);
  c.beginPath();
  ring(EDGE);
  c.fillStyle = ink.disc;
  c.fill();
  c.save();
  c.clip();
  c.beginPath();
  ring(HORIZON.r, 0, HORIZON.y);
  c.fillStyle = ink.up;
  c.fill();
  if (v.light > 0) {
    c.globalAlpha = v.light;
    c.fillStyle = ink.day;
    c.fill();
  }

  // Fixed to the place: equal heights above the horizon.
  c.lineWidth = 1;
  c.strokeStyle = ink.line;
  c.globalAlpha = 0.17;
  c.beginPath();
  for (const alt of [30, 60]) {
    const a = almucantar(alt);
    ring(a.r, 0, a.y);
  }
  c.stroke();

  // Turning with the sky: hours of right ascension, declination, the sun's path, the Milky Way.
  c.save();
  c.rotate(-lst * RAD);
  c.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = i * 30 * RAD;
    const from = i % 3 ? 0.268 : 0.09;
    c.moveTo(Math.sin(a) * from * u, Math.cos(a) * from * u);
    c.lineTo(Math.sin(a) * EDGE * u, Math.cos(a) * EDGE * u);
  }
  for (const r of [0.268, 0.577, 1, 1.732]) ring(r);
  c.globalAlpha = 0.13;
  c.stroke();
  c.beginPath();
  ring(ecliptic.r, ecliptic.x);
  c.setLineDash([2, 5]);
  c.globalAlpha = 0.5;
  c.stroke();
  c.setLineDash([]);
  milky.forEach((line, i) => {
    c.beginPath();
    let pen = false;
    for (const p of line) {
      if (p.dec < -45) pen = false;
      else if (pen) c.lineTo(p.x * u, p.y * u);
      else {
        c.moveTo(p.x * u, p.y * u);
        pen = true;
      }
    }
    c.globalAlpha = (0.34 - Math.abs(i - 3) * 0.055) * (0.35 + 0.65 * night);
    c.stroke();
  });
  c.restore();

  // Figures. Each line grows with the figure's own progress.
  c.lineCap = "round";
  figures.forEach((f, i) => {
    const p = v.drawn[i];
    if (p <= 0) return;
    const ease = 1 - (1 - p) ** 3;
    const reach = ease * f.length;
    c.beginPath();
    for (const l of f.lines) {
      const part = Math.min(1, (reach - l.at) / l.len);
      if (part <= 0) continue;
      const [ax, ay] = at(l.a);
      const [bx, by] = at(l.b);
      c.moveTo(ax, ay);
      c.lineTo(ax + (bx - ax) * part, ay + (by - ay) * part);
    }
    const k = v.lit[i];
    if (k < 1) {
      c.strokeStyle = ink.line;
      c.lineWidth = 1;
      c.globalAlpha = 0.62 * (1 - k) * (0.12 + 0.88 * night);
      c.stroke();
    }
    if (k > 0) {
      c.strokeStyle = ink.accent;
      c.lineWidth = v.small ? 1.5 : 1.8;
      c.globalAlpha = k * (0.2 + 0.8 * night);
      c.stroke();
    }
  });

  c.fillStyle = ink.star;
  c.strokeStyle = ink.star;
  const size = Math.min(1.7, Math.max(0.72, u / 320));
  for (const s of stars) {
    const [x, y] = at(s);
    const r = Math.max(0.75, (4.9 - s.mag) * 0.66) * size;
    // Bright stars stay visible longest at dusk.
    c.globalAlpha = Math.min(1, Math.max(0.1, night * 2.1 - s.mag * 0.22 * v.light));
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
    if (s.mag < 1.7 && !v.small) {
      const k = r * 2.5;
      c.globalAlpha *= 0.6;
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(x - k, y);
      c.lineTo(x + k, y);
      c.moveTo(x, y - k);
      c.lineTo(x, y + k);
      c.stroke();
    }
  }

  // The part below the horizon sinks back into the page.
  c.beginPath();
  ring(EDGE + 0.01);
  ring(HORIZON.r, 0, HORIZON.y);
  c.globalAlpha = 0.76;
  c.fillStyle = ink.disc;
  c.fill("evenodd");
  c.restore();

  c.globalAlpha = 0.95;
  c.strokeStyle = ink.line;
  c.lineWidth = 1.4;
  c.beginPath();
  ring(HORIZON.r, 0, HORIZON.y);
  c.stroke();

  // Names, upright, for what stands above the horizon. The chosen figure comes first, then bright
  // stars, then the rest; a name that would touch an earlier one fades away.
  c.textBaseline = "alphabetic";
  const boxes: number[][] = [];
  let settled = true;
  const write = (
    key: string,
    text: string,
    side: CanvasTextAlign,
    x: number,
    y: number,
    alpha: number,
  ) => {
    const w = c.measureText(text).width;
    const left = side === "center" ? x - w / 2 : side === "right" ? x - w : x;
    const box = [left - 5, y - 15, left + w + 5, y + 5];
    const free = !boxes.some(
      (o) => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1],
    );
    const was = v.seen.get(key) ?? 0;
    const k = Math.min(1, Math.max(0, was + (free ? v.dt : -v.dt) / 220));
    v.seen.set(key, k);
    if (free) boxes.push(box);
    if (k !== (free ? 1 : 0)) settled = false;
    c.textAlign = side;
    c.globalAlpha = Math.max(0, alpha) * k;
    c.fillText(text, x, y);
  };
  const title = (f: (typeof figures)[number], i: number) => {
    const k = v.lit[i];
    if (v.drawn[i] < 0.75 || ((v.small || f.weight < 0.5) && k < 0.5)) return;
    if (where(f.ra, f.dec, lst).alt < 15) return;
    let low = -1e9;
    let mid = 0;
    for (const l of f.lines) {
      const [x, y] = at(l.a);
      low = Math.max(low, y, at(l.b)[1]);
      mid += x / f.lines.length;
    }
    c.font = `${k > 0.5 ? 500 : 400} ${v.small ? 14 : 13 + 3 * k}px ${ink.display}`;
    c.fillStyle = k > 0.5 ? ink.accent : ink.line;
    const alpha = (v.drawn[i] - 0.75) * 4 * (0.76 + 0.24 * k) * (0.1 + 0.9 * night);
    write(f.code, f.name, "center", mid, low + 22, alpha);
  };
  const order = figures.map((_, i) => i).sort((a, b) => figures[b].weight - figures[a].weight);
  for (const i of order) if (v.lit[i] > 0.5) title(figures[i], i);
  if (!v.small) {
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      if (!s.name) continue;
      const n = figures.findIndex((f) => f.code === s.code);
      const k = s.mag < 1.45 ? 1 : (v.lit[n] ?? 0);
      const a = where(s.ra, s.dec, lst).alt;
      if (a < 5 || !k) continue;
      const [x, y] = at(s);
      // Names stay on the outer side of their figure.
      const off = n < 0 ? 0 : ((s.ra - figures[n].ra + 540) % 360) - 180;
      const east = off * Math.cos((lst - s.ra) * RAD) > 0;
      c.font = `400 13px ${ink.body}`;
      c.fillStyle = ink.star;
      const alpha = Math.min(1, (a - 5) / 6) * 0.82 * k * night;
      write(
        s.name,
        s.name,
        east ? "right" : "left",
        x + (east ? -11 : 11) * size,
        y - 7 * size,
        alpha,
      );
    }
  }
  for (const i of order) if (v.lit[i] <= 0.5) title(figures[i], i);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = ink.line;
  c.font = `400 13px ${ink.display}`;
  for (const w of winds) {
    if (w.name === "North" && !v.small) continue;
    const dx = w.x;
    const dy = w.y - HORIZON.y;
    const l = Math.hypot(dx, dy);
    const off = w.name === "South" ? -15 : 24;
    c.globalAlpha = 0.9;
    c.fillText(w.name, w.x * u + (dx / l) * (off + (dx ? 8 : 0)), w.y * u + (dy / l) * off);
  }

  // Two rings. They run against the sky: hours inside, days outside.
  const day = (((v.t + v.drift) % DAYS) + DAYS) % DAYS;
  const hour = (((v.t % 1) + 1) % 1) * 24;
  c.strokeStyle = ink.line;
  c.lineWidth = 1;
  c.globalAlpha = 0.6;
  c.beginPath();
  for (const r of [EDGE, HOUR, YEAR]) ring(r);
  c.stroke();
  const spoke = (deg: number, from: number, to: number) => {
    const a = (v.mark + deg) * RAD;
    c.moveTo(Math.sin(a) * from * u, Math.cos(a) * from * u);
    c.lineTo(Math.sin(a) * to * u, Math.cos(a) * to * u);
  };
  const label = (text: string, deg: number, r: number) => {
    const a = (v.mark + deg) * RAD;
    c.save();
    c.translate(Math.sin(a) * r * u, Math.cos(a) * r * u);
    c.rotate(-a);
    c.fillText(text, 0, 0);
    c.restore();
  };
  c.globalAlpha = 0.5;
  c.beginPath();
  for (let i = 0; i < 96; i++)
    spoke((i / 4 - hour) * 15, EDGE, EDGE + (i % 4 ? (i % 2 ? 0.016 : 0.026) : 0.04));
  for (let i = 0; i < DAYS; i++) {
    const deg = ((i + 0.5 - day) * 360) / DAYS;
    spoke(deg, HOUR, HOUR + (i % 5 ? 0.02 : 0.034));
  }
  for (const m of month) spoke(((m.from - day) * 360) / DAYS, HOUR, YEAR);
  c.stroke();
  c.globalAlpha = 0.92;
  const px = Math.max(12, Math.min(20, u * 0.043));
  c.font = `400 ${px}px ${ink.display}`;
  for (let i = 0; i < 24; i++) label(String(i), (i - hour) * 15, EDGE + 0.077);
  for (const m of month) label(m.name, ((m.from + m.days / 2 - day) * 360) / DAYS, HOUR + 0.088);

  c.globalAlpha = 1;
  c.strokeStyle = ink.accent;
  c.lineWidth = 2;
  c.beginPath();
  spoke(0, v.small ? EDGE : EDGE - 0.035, EDGE + (v.small ? 0.03 : 0.042));
  spoke(0, HOUR, HOUR + 0.042);
  spoke(0, YEAR, YEAR + 0.03);
  c.stroke();
  const a = v.mark * RAD;
  c.fillStyle = ink.accent;
  c.beginPath();
  c.arc(Math.sin(a) * (YEAR + 0.03) * u, Math.cos(a) * (YEAR + 0.03) * u, 4.5, 0, TAU);
  c.fill();
  c.restore();
  return settled;
}
