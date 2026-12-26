/*
 * Marbling as plain geometry. Every drop of ink is a closed outline, and every tool is a map of
 * the plane that keeps areas as they are, the way ink on water does:
 *   a drop pushes everything outwards, a tine drags the ink beside it, a swirl turns it.
 * Outlines get new points wherever a tool stretches them, so edges stay sharp at any size.
 */

export type Blob = { ink: string; pts: Float32Array };
type Box = [left: number, top: number, right: number, bottom: number];
export type Warp = (x: number, y: number, out: Float32Array) => void;

/** The tray is always this big; on the page it is cropped like a cover picture. */
export const TRAY = { w: 1600, h: 1000 };

/** Points closer than this are merged, points further apart get more between them. */
const FINE = { longest: 7, shortest: 0.55 };
const COARSE = { longest: 18, shortest: 1.4 };
const MANY_POINTS = 150000;
const out = new Float32Array(2);
let buffer = new Float32Array(4096);

function warpOne(pts: Float32Array, warp: Warp, { longest, shortest }: typeof FINE) {
  const n = pts.length;
  if (!n) return pts;
  let size = 0;
  let keptX = Number.NaN;
  let keptY = Number.NaN;
  const push = (x: number, y: number) => {
    if (size > 2 && (x - keptX) ** 2 + (y - keptY) ** 2 < shortest * shortest) return;
    if (size + 2 > buffer.length) {
      const bigger = new Float32Array(buffer.length * 2);
      bigger.set(buffer);
      buffer = bigger;
    }
    buffer[size++] = x;
    buffer[size++] = y;
    keptX = x;
    keptY = y;
  };
  let ax = pts[n - 2];
  let ay = pts[n - 1];
  warp(ax, ay, out);
  let wx = out[0];
  let wy = out[1];
  for (let i = 0; i < n; i += 2) {
    const bx = pts[i];
    const by = pts[i + 1];
    warp(bx, by, out);
    const vx = out[0];
    const vy = out[1];
    const parts = Math.min(24, Math.ceil(Math.sqrt((vx - wx) ** 2 + (vy - wy) ** 2) / longest));
    for (let k = 1; k < parts; k++) {
      warp(ax + ((bx - ax) * k) / parts, ay + ((by - ay) * k) / parts, out);
      push(out[0], out[1]);
    }
    push(vx, vy);
    ax = bx;
    ay = by;
    wx = vx;
    wy = vy;
  }
  return buffer.slice(0, size);
}

const boxes = new WeakMap<Blob, Box>();

function boxOf(blob: Blob): Box {
  let box = boxes.get(blob);
  if (!box) {
    box = [1e9, 1e9, -1e9, -1e9];
    for (let i = 0; i < blob.pts.length; i += 2) {
      const x = blob.pts[i];
      const y = blob.pts[i + 1];
      if (x < box[0]) box[0] = x;
      if (x > box[2]) box[2] = x;
      if (y < box[1]) box[1] = y;
      if (y > box[3]) box[3] = y;
    }
    boxes.set(blob, box);
  }
  return box;
}

/** Moves every outline. Nothing is changed in place, so an older tray can be kept for undo. */
export function warpAll(blobs: Blob[], warp: Warp, only?: Box): Blob[] {
  const points = blobs.reduce((n, b) => n + b.pts.length / 2, 0);
  const detail = points > MANY_POINTS ? COARSE : FINE;
  return blobs.map((b) => {
    if (only) {
      const [l, t, r, d] = boxOf(b);
      if (l > only[2] || r < only[0] || t > only[3] || d < only[1]) return b;
    }
    return { ink: b.ink, pts: warpOne(b.pts, warp, detail) };
  });
}

/** Leaves out ink that has been pushed far over the rim. */
export const skim = (blobs: Blob[]) =>
  blobs.filter((b) => {
    const [l, t, r, d] = boxOf(b);
    return l < TRAY.w + 300 && r > -300 && t < TRAY.h + 300 && d > -300;
  });

/* ---------- drops ---------- */

/** Lets a drop at x, y grow by an area of pi times `area`. The drop itself grows with it. */
export const swell =
  (cx: number, cy: number, area: number): Warp =>
  (x, y, to) => {
    const dx = x - cx;
    const dy = y - cy;
    const k = Math.sqrt(1 + area / Math.max(dx * dx + dy * dy, 0.01));
    to[0] = cx + dx * k;
    to[1] = cy + dy * k;
  };

export function dot(x: number, y: number, r: number, ink: string): Blob {
  const n = Math.max(20, Math.round(r * 1.3));
  const pts = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    pts[i * 2] = x + Math.cos((i / n) * Math.PI * 2) * r;
    pts[i * 2 + 1] = y + Math.sin((i / n) * Math.PI * 2) * r;
  }
  return { ink, pts };
}

export const drop = (blobs: Blob[], x: number, y: number, r: number, ink: string): Blob[] => [
  ...warpAll(blobs, swell(x, y, r * r)),
  dot(x, y, r, ink),
];

/* ---------- tines, combs, swirls ---------- */

export type Comb = {
  /** Which way the comb travels. */
  way: "down" | "up" | "right" | "left";
  /** Distance between two tines and where the first one stands. */
  gap: number;
  from: number;
  /** How far a tine drags the ink, and how far to the side it is felt. */
  pull: number;
  reach: number;
  /** Every second tine goes the other way: the Turkish gelgit, "come and go". */
  turns?: boolean;
};

/**
 * One pass of a comb. `front` is where the comb stands now: ink behind it has moved by the full
 * pull, ink ahead of it not at all. Leave it out for the finished pass.
 */
export function comb(c: Comb, front?: number): Warp {
  const upright = c.way === "down" || c.way === "up";
  const sign = c.way === "down" || c.way === "right" ? 1 : -1;
  const soft = c.pull * 3.2;
  return (x, y, to) => {
    const across = ((((upright ? x : y) - c.from) % (2 * c.gap)) + 2 * c.gap) % (2 * c.gap);
    const second = across >= c.gap;
    const d = across - (second ? c.gap : 0);
    const near = Math.exp(-d / c.reach);
    const far = Math.exp(-(c.gap - d) / c.reach);
    let move = c.turns ? (near - far) * (second ? -1 : 1) : near + far;
    if (front !== undefined) {
      const behind = (front - (upright ? y : x) * sign) / soft;
      const t = Math.min(1, Math.max(0, behind));
      move *= t * t * (3 - 2 * t);
    }
    move *= c.pull * sign;
    to[0] = upright ? x : x + move;
    to[1] = upright ? y + move : y;
  };
}

/** Turns the ink round a point, most in the middle. */
export const swirl =
  (cx: number, cy: number, turn: number, reach: number): Warp =>
  (x, y, to) => {
    const dx = x - cx;
    const dy = y - cy;
    const a = turn * Math.exp(-((dx * dx + dy * dy) / (reach * reach)));
    const c = Math.cos(a);
    const s = Math.sin(a);
    to[0] = cx + dx * c - dy * s;
    to[1] = cy + dx * s + dy * c;
  };

/**
 * A stylus pulled along `path` (x, y, x, y ...). The ink flows round it as water would: the
 * velocity is the curl of a soft bump, so nothing is squeezed or lost.
 */
export function pull(blobs: Blob[], path: number[], reach: number): Blob[] {
  const s2 = reach * reach;
  const far = reach * 4;
  const xs = path.filter((_, i) => i % 2 === 0);
  const ys = path.filter((_, i) => i % 2 === 1);
  const box: Box = [
    Math.min(...xs) - far,
    Math.min(...ys) - far,
    Math.max(...xs) + far,
    Math.max(...ys) + far,
  ];
  const warp: Warp = (x0, y0, to) => {
    let x = x0;
    let y = y0;
    for (let i = 2; i < path.length; i += 2) {
      const rx = x - path[i - 2];
      const ry = y - path[i - 1];
      const d2 = rx * rx + ry * ry;
      if (d2 > far * far) continue;
      const dx = path[i] - path[i - 2];
      const dy = path[i + 1] - path[i - 1];
      const g = Math.exp(-d2 / (2 * s2));
      const cross = ((dx * ry - dy * rx) * g) / s2;
      x += dx * g - cross * ry;
      y += dy * g + cross * rx;
    }
    to[0] = x;
    to[1] = y;
  };
  return warpAll(blobs, warp, box);
}

/* ---------- drawing ---------- */

export function paint(
  g: CanvasRenderingContext2D,
  blobs: Blob[],
  water: string,
  scale: number,
  left: number,
  top: number,
) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = water;
  g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  g.setTransform(scale, 0, 0, scale, left, top);
  for (const { ink, pts } of blobs) {
    if (pts.length < 6) continue;
    g.beginPath();
    g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.closePath();
    g.fillStyle = ink;
    g.fill();
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
}
