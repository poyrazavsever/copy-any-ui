/** The room as a cut-away model. x runs along the length, y along the width, z up; the far corner is 0, 0, 0. */
export type Size = { length: number; width: number; height: number };
export type Side = "left" | "right";

export const VIEW = { w: 860, h: 600 };
const COS = Math.cos(Math.PI / 6);

export function camera({ length: l, width: w, height: h }: Size) {
  const scale = Math.min(700 / ((l + w) * COS), 505 / ((l + w) / 2 + h), 112);
  const left = (VIEW.w - (l + w) * COS * scale) / 2 + w * COS * scale;
  const top = (VIEW.h - ((l + w) / 2 + h) * scale) / 2 + h * scale;
  const at = (x: number, y: number, z: number): [number, number] => [
    left + (x - y) * COS * scale,
    top + ((x + y) / 2 - z) * scale,
  ];
  /** u metres from the far corner along a wall, z up, out metres into the room */
  const on = (side: Side, u: number, z: number, out = 0) =>
    side === "right" ? at(u, out, z) : at(out, u, z);
  return { scale, at, on };
}
export type Camera = ReturnType<typeof camera>;

export const path = (points: [number, number][]) =>
  `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;

export const box = (
  cam: Camera,
  side: Side,
  u0: number,
  u1: number,
  z0: number,
  z1: number,
  out = 0,
) =>
  path([
    cam.on(side, u0, z0, out),
    cam.on(side, u1, z0, out),
    cam.on(side, u1, z1, out),
    cam.on(side, u0, z1, out),
  ]);

/** Stands doors on the right wall and windows on the left; what does not fit is on the walls we look through. */
export function openings(size: Size, doors: number, windows: number) {
  const { length: l, width: w, height: h } = size;
  const doorAt: number[] = [];
  for (let u = l - 1.25; u > 0.3 && doorAt.length < doors; u -= 1.15) doorAt.push(u);
  const spread = (n: number, from: number, to: number) =>
    Array.from({ length: n }, (_, i) => from + ((to - from) * (i + 0.5)) / n - 0.6);
  const fitLeft = Math.min(windows, Math.max(0, Math.floor((w - 0.2) / 1.5)));
  const free = (doorAt.at(-1) ?? l) - 0.15;
  const fitRight = Math.min(windows - fitLeft, Math.max(0, Math.floor((free - 0.2) / 1.5)));
  return {
    doors: doorAt,
    left: spread(fitLeft, 0, w),
    right: spread(fitRight, 0.1, free),
    doorTop: Math.min(2, h - 0.1),
    windowTop: Math.min(2.1, h - 0.18),
    hidden: doors - doorAt.length + windows - fitLeft - fitRight,
  };
}

/** Upright strokes, about 0.8 m wide: down the right wall from its near end to the corner, then out along the left. */
export function strokes({ length, width }: Size) {
  const right = Math.max(1, Math.round(length / 0.85));
  const left = Math.max(1, Math.round(width / 0.85));
  return { right, left, count: right + left };
}

/** Where the roller is, and what is covered, when `done` (0 to 1) of the walls is painted. */
export function rolled(size: Size, done: number) {
  const { right, left, count } = strokes(size);
  const at = Math.min(done, 1) * count;
  const n = Math.min(count - 1, Math.floor(at));
  const t = at - n;
  const part = (1 - Math.cos(Math.PI * t)) / 2;
  const up = (count - 1 - n) % 2 === 1;
  const z = (up ? part : 1 - part) * size.height;
  const side: Side = n < right ? "right" : "left";
  const band = side === "right" ? size.length / right : size.width / left;
  const u = side === "right" ? size.length - (n + 1) * band : (n - right) * band;
  return { side, band, u, z, up, n };
}

/** The covered part of one wall. Unwet walls give an empty path. */
export function covered(cam: Camera, size: Size, side: Side, done: number) {
  const end = side === "right" ? size.length : size.width;
  const h = size.height;
  if (done >= 1) return box(cam, side, 0, end, 0, h);
  const now = rolled(size, done);
  if (now.side !== side) return side === "right" ? box(cam, side, 0, end, 0, h) : "";
  const stroke = now.up
    ? box(cam, side, now.u, now.u + now.band, 0, now.z)
    : box(cam, side, now.u, now.u + now.band, now.z, h);
  const before = side === "right" ? [now.u + now.band, end] : [0, now.u];
  const [a = 0, b = 0] = before;
  return b - a > 0.001 ? box(cam, side, a, b, 0, h) + stroke : stroke;
}

/** The roller itself: a cylinder against the wall, a bent wire, a pole held out into the room. */
export function roller(cam: Camera, size: Size, done: number) {
  const { side, band, u, z: raw } = rolled(size, done);
  const r = 0.14;
  const z = Math.min(size.height - r, Math.max(0.2 + r, raw));
  const a = u + 0.03;
  const b = u + band - 0.03;
  const ring = (at: number) =>
    Array.from({ length: 28 }, (_, i) => {
      const k = (i / 28) * Math.PI * 2;
      return cam.on(side, at, z + Math.sin(k) * r, r + Math.cos(k) * r);
    });
  const [ax, ay] = cam.on(side, a, z, r);
  const [bx, by] = cam.on(side, b, z, r);
  const near = ring(b);
  const far = ring(a);
  const cross = ([x, y]: [number, number]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax);
  let hi = 0;
  let lo = 0;
  far.forEach((p, i) => {
    if (cross(p) > cross(far[hi] ?? p)) hi = i;
    if (cross(p) < cross(far[lo] ?? p)) lo = i;
  });
  const pick = (list: [number, number][], i: number) => list[i] ?? [0, 0];
  const depth = side === "right" ? size.width : size.length;
  const pole = 0.6 * size.height + 0.2;
  const hand = 0.12 + 0.4 * z;
  const lean = Math.min(depth - 0.05, Math.sqrt(Math.max(0.1, pole * pole - (z - hand) ** 2)));
  const mid = (a + b) / 2;
  const go = (k: number) => cam.on(side, mid, z + (hand - z) * k, r + (lean - r) * k);
  const line = (list: [number, number][]) =>
    list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return {
    body: path(far) + path([pick(far, hi), pick(near, hi), pick(near, lo), pick(far, lo)]),
    cap: path(near),
    wire: line([
      cam.on(side, b, z, r),
      cam.on(side, b + 0.06, z, r),
      cam.on(side, b + 0.06, z + (hand - z) * 0.16, r + (lean - r) * 0.16),
      go(0.16),
      go(0.3),
    ]),
    pole: line([go(0.28), go(1)]),
    grip: line([go(0.74), go(1)]),
  };
}
