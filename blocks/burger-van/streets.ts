import type { DayId } from "./data";

/** The town as a small street graph. Stops sit on the streets, so the van can drive through them. */

export type Point = { x: number; y: number };

export const TOWN = { w: 1440, h: 640 };

const NODES: Record<string, Point> = {
  a: { x: 130, y: 172 },
  b: { x: 420, y: 150 },
  i: { x: 836, y: 128 },
  c: { x: 1080, y: 128 },
  d: { x: 1350, y: 128 },
  e: { x: 130, y: 500 },
  f: { x: 462, y: 500 },
  j: { x: 836, y: 500 },
  g: { x: 1080, y: 500 },
  h: { x: 1350, y: 500 },
  mon: { x: 130, y: 340 },
  tue: { x: 1215, y: 128 },
  wed: { x: 292, y: 500 },
  thu: { x: 836, y: 316 },
  fri: { x: 441, y: 325 },
  sat: { x: 1215, y: 500 },
  sun: { x: 275, y: 161 },
};

const LINKS: [string, string][] = [
  ["a", "sun"],
  ["sun", "b"],
  ["b", "i"],
  ["i", "c"],
  ["c", "tue"],
  ["tue", "d"],
  ["a", "mon"],
  ["mon", "e"],
  ["b", "fri"],
  ["fri", "f"],
  ["i", "thu"],
  ["thu", "j"],
  ["c", "g"],
  ["d", "h"],
  ["e", "wed"],
  ["wed", "f"],
  ["f", "j"],
  ["j", "g"],
  ["g", "sat"],
  ["sat", "h"],
];

/** Which way the hatch opens at each stop, and where the sign with the hours stands. */
export const STOPS: Record<DayId, { face: Point; sign: Point }> = {
  mon: { face: { x: -1, y: 0 }, sign: { x: 262, y: 340 } },
  tue: { face: { x: 0, y: -1 }, sign: { x: 1215, y: 206 } },
  wed: { face: { x: 0, y: 1 }, sign: { x: 292, y: 422 } },
  thu: { face: { x: -1, y: 0 }, sign: { x: 961, y: 316 } },
  fri: { face: { x: 1, y: 0 }, sign: { x: 308, y: 325 } },
  sat: { face: { x: 0, y: -1 }, sign: { x: 1215, y: 580 } },
  sun: { face: { x: 0, y: 1 }, sign: { x: 275, y: 84 } },
};

export const at = (id: string): Point => NODES[id] ?? { x: 0, y: 0 };

const gap = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y);

const nextTo = (id: string) =>
  LINKS.flatMap(([p, q]) => (p === id ? [q] : q === id ? [p] : [])) as string[];

/** Shortest way that never turns round in the street: the van cannot go back to where it came from. */
export function findWay(from: string, cameFrom: string, to: string): string[] {
  if (from === to) return [from];
  type Step = { way: string[]; length: number };
  const open: Step[] = nextTo(from)
    .filter((n) => n !== cameFrom)
    .map((n) => ({ way: [from, n], length: gap(at(from), at(n)) }));
  const seen = new Set<string>();
  while (open.length) {
    open.sort((p, q) => p.length - q.length);
    const { way, length } = open.shift() as Step;
    const here = way[way.length - 1] as string;
    const before = way[way.length - 2] as string;
    if (here === to) return way;
    if (seen.has(`${before}>${here}`)) continue;
    seen.add(`${before}>${here}`);
    for (const n of nextTo(here)) {
      if (n !== before) open.push({ way: [...way, n], length: length + gap(at(here), at(n)) });
    }
  }
  return [from, to];
}

export type Track = { points: Point[]; along: number[]; marks: number[]; length: number };

const CORNER = 46;

/** Turns corner points into a fine line with round bends, measured along its length. */
export function layTrack(corners: Point[]): Track {
  const points: Point[] = [corners[0] as Point];
  const marks: number[] = [0];
  const along: number[] = [0];
  const push = (p: Point) => {
    const last = points[points.length - 1] as Point;
    const step = gap(last, p);
    if (step < 0.01) return;
    along.push((along[along.length - 1] as number) + step);
    points.push(p);
  };
  for (let k = 1; k < corners.length; k++) {
    const p = corners[k] as Point;
    const next = corners[k + 1];
    if (!next) {
      push(p);
      marks.push(along[along.length - 1] as number);
      continue;
    }
    const prev = corners[k - 1] as Point;
    const cut = Math.min(CORNER, gap(prev, p) / 2, gap(p, next) / 2);
    const inn = mix(p, prev, cut / Math.max(1, gap(prev, p)));
    const out = mix(p, next, cut / Math.max(1, gap(p, next)));
    push(inn);
    for (let t = 1; t <= 10; t++) {
      push(mix(mix(inn, p, t / 10), mix(p, out, t / 10), t / 10));
      if (t === 5) marks.push(along[along.length - 1] as number);
    }
  }
  return { points, along, marks, length: along[along.length - 1] as number };
}

const mix = (p: Point, q: Point, t: number): Point => ({
  x: p.x + (q.x - p.x) * t,
  y: p.y + (q.y - p.y) * t,
});

export function pointOn(track: Track, s: number): Point {
  const { points, along, length } = track;
  const d = Math.min(length, Math.max(0, s));
  let k = 1;
  while (k < along.length - 1 && (along[k] as number) < d) k++;
  const from = along[k - 1] ?? 0;
  const to = along[k] ?? from;
  const p = points[k - 1] as Point;
  return mix(p, points[k] ?? p, to > from ? (d - from) / (to - from) : 0);
}

/** 1 when the wanted side is on the right of the van, -1 when it is on the left. */
export function hatchSide(angle: number, face: Point): 1 | -1 {
  const r = (angle * Math.PI) / 180;
  return -Math.sin(r) * face.x + Math.cos(r) * face.y >= 0 ? 1 : -1;
}
