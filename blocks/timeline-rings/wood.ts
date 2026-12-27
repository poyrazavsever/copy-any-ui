import { indexOf, orders } from "./years";

/** Everything here is plain arithmetic with fixed seeds, so server and browser draw the same tree. */

const directions = 72;
/** The disc turns this much per year, so all sixty-two years make one full turn. */
export const turn = 360 / orders.length;
/** Half the side of the square drawing: the bark always fits, however the disc is turned. */
export const half = 600;
/** Mean radius of the wood in drawing units, without the bark. */
const wood = 500;
const scale = wood / orders.reduce((a, b) => a + b, 0);

const hash = (n: number) => {
  let h = Math.imul(n ^ 0x5bd1e995, 0x27d4eb2d);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
};
const soft = (t: number) => t * t * (3 - 2 * t);
/** Smooth noise from -1 to 1 that closes after `around` steps of x. */
const noise = (x: number, y: number, around: number, seed: number) => {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const at = (i: number, j: number) =>
    hash((((i % around) + around) % around) * 131 + j * 7919 + seed);
  const u = soft(x - x0);
  const v = soft(y - y0);
  const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * u;
  const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * u;
  return (a + (b - a) * v) * 2 - 1;
};

/** Degrees between two directions, 0 to 180. */
const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

const fire = indexOf(1987);
export const scarAt = fire * turn;

/** How much of a year's growth goes in one direction. Never below a quarter, so rings never cross. */
function share(year: number, deg: number) {
  const slow =
    1 +
    0.3 * noise((deg / 360) * 3, year / 26, 3, 11) +
    0.17 * noise((deg / 360) * 7, year / 14, 7, 29) +
    0.1 * noise((deg / 360) * 18, year / 5, 18, 47);
  // The burnt side stops growing, then the new wood rolls over the wound and closes it.
  const near = Math.max(0, 1 - apart(deg, scarAt) / 17);
  const since = year - fire;
  let wound = 1;
  if (since >= 0 && since < 5) wound = 1 - 0.72 * soft(near);
  else if (since >= 5 && since < 15) wound = 1 + 0.34 * soft(near);
  return Math.max(0.25, slow * wound);
}

/** radius[year][direction], the outer edge of every ring. */
export const radius: number[][] = [];
{
  let edge = Array.from({ length: directions }, () => 0);
  orders.forEach((n, year) => {
    const parts = edge.map((_, d) => share(year, (d * 360) / directions));
    const mean = parts.reduce((a, b) => a + b, 0) / directions;
    edge = edge.map((r, d) => r + (n * scale * parts[d]) / mean);
    radius.push(edge);
  });
}

/** Edge of the tree after `p` years, in between two years too. p = -1 is the pith. */
const edgeAt = (p: number, d: number) => {
  const low = Math.floor(p);
  const a = low < 0 ? 0 : radius[Math.min(low, radius.length - 1)][d];
  const b = radius[Math.min(low + 1, radius.length - 1)][d];
  return a + (b - a) * (p - low);
};

/** The same edge in any direction, for the pointer on the reading line. */
export function reach(p: number, deg: number) {
  const x = ((((deg % 360) + 360) % 360) / 360) * directions;
  const d = Math.floor(x) % directions;
  const e = (d + 1) % directions;
  return edgeAt(p, d) + (edgeAt(p, e) - edgeAt(p, d)) * (x - Math.floor(x));
}

type Point = [number, number];
const around = Array.from({ length: directions }, (_, d) => {
  const a = (d / directions) * Math.PI * 2;
  return [Math.cos(a), Math.sin(a)] as Point;
});
const f = (n: number) => String(Math.round(n * 10) / 10);

/** A closed soft curve through the middles of the given points. */
function loop(points: Point[]) {
  const mid = (a: Point, b: Point) => `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
  const end = points[points.length - 1];
  return `M${mid(end, points[0])}${points
    .map((p, i) => `Q${f(p[0])} ${f(p[1])} ${mid(p, points[(i + 1) % points.length])}`)
    .join("")}Z`;
}

export const outline = (p: number, extra = 0) =>
  loop(around.map(([x, y], d) => [x * (edgeAt(p, d) + extra), y * (edgeAt(p, d) + extra)]));

/** Larch bark: thick plates with cracks between them. */
export const bark = (() => {
  const steps = 288;
  const points = Array.from({ length: steps }, (_, i) => {
    const deg = (i / steps) * 360;
    const a = (deg / 180) * Math.PI;
    const plate = noise((i / steps) * 58, 0.5, 58, 71);
    const chip = noise((i / steps) * 144, 0.5, 144, 83);
    const r = reach(orders.length - 1, deg) + 23 + plate * 9 + chip * 3;
    return [Math.cos(a) * r, Math.sin(a) * r] as Point;
  });
  return loop(points);
})();

/** Rays and pores: short strokes that all point at the pith. */
export const rays = Array.from({ length: 520 }, (_, i) => {
  const turned = hash(i * 3 + 1);
  const a = turned * Math.PI * 2;
  const long = 8 + hash(i * 3 + 3) * 34;
  const r = 24 + Math.sqrt(hash(i * 3 + 2)) * (reach(orders.length - 1, turned * 360) - 28 - long);
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return `M${f(c * r)} ${f(s * r)}L${f(c * (r + long))} ${f(s * (r + long))}`;
}).join("");

/** A drying crack, as every slice of a trunk gets one. */
const wedge = (deg: number, from: number, to: number, wide: number, seed: number) => {
  const a = (deg / 180) * Math.PI;
  const left: Point[] = [];
  const right: Point[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const r = from + (to - from) * t;
    const off = noise(t * 5, 0.5, 99, seed) * 7 * t;
    const half = (wide / 2) * Math.sin(Math.PI * (0.06 + t * 0.94)) ** 0.7;
    left.push([r, off - half]);
    right.unshift([r, off + half]);
  }
  return `M${[...left, ...right]
    .map(
      ([x, y]) => `${f(x * Math.cos(a) - y * Math.sin(a))} ${f(x * Math.sin(a) + y * Math.cos(a))}`,
    )
    .join("L")}Z`;
};
export const cracks = [
  wedge(208, 6, 330, 5, 5),
  wedge(36, 10, 150, 3, 9),
  wedge(312, 300, 440, 3, 15),
].join("");

/** Part of one ring, from one direction to another: the char of the fire, the silt of the flood. */
export function arc(year: number, from: number, to: number, depth = 1) {
  const outer: string[] = [];
  const inner: string[] = [];
  const steps = Math.max(6, Math.round((to - from) / 4));
  for (let i = 0; i <= steps; i++) {
    const deg = from + ((to - from) * i) / steps;
    const a = (deg / 180) * Math.PI;
    const thick = Math.sin((Math.PI * i) / steps) ** 0.6;
    const low = reach(year - 1, deg);
    const high = reach(year, deg);
    const r = low + (high - low) * depth * thick;
    outer.push(`${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}`);
    inner.unshift(`${f(Math.cos(a) * low)} ${f(Math.sin(a) * low)}`);
  }
  return `M${[...outer, ...inner].join("L")}Z`;
}

/** The night of the fire, still in the wood. */
export const char = arc(fire, scarAt - 15, scarAt + 15, 1.6);
