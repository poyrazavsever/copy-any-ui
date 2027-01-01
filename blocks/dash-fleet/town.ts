/** The town: four rings, twelve roads out of the middle, and a river that only some streets cross. */
export type Point = [x: number, y: number];
export const MIDDLE: Point = [860, 360];
export const SPOKES = 12;
const RADII = [0, 92, 178, 272, 372];

const round = (v: number) => Math.round(v * 10) / 10;
/** A place on a ring; the rings are a little uneven, as streets are. */
const place = (ring: number, spoke: number, radius = RADII[ring]): Point => {
  const a = ((spoke + 0.35) / SPOKES) * Math.PI * 2;
  const r = radius * (1 + 0.05 * Math.sin(a * 3 + 1) + 0.025 * Math.sin(a * 5));
  return [round(MIDDLE[0] + Math.cos(a) * r * 1.3), round(MIDDLE[1] + Math.sin(a) * r)];
};

export type Node = { id: string; at: Point };
export type Street = {
  id: string;
  a: string;
  b: string;
  line: Point[];
  long: number;
  ring: number;
};

export const lengthOf = (line: Point[]) =>
  line.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - line[i][0], p[1] - line[i][1]), 0);
export const pathOf = (line: Point[]) => `M${line.map((p) => p.join(" ")).join("L")}`;

export const river: Point[] = Array.from({ length: 61 }, (_, i) => {
  const x = -300 + i * 40;
  return [x, round(520 + 52 * Math.sin(x / 210) + 26 * Math.sin(x / 97 + 1))];
});
const crosses = (line: Point[]) => {
  const over = (p: Point) => {
    const i = Math.min(59, Math.max(0, Math.floor((p[0] + 300) / 40)));
    const k = (p[0] - river[i][0]) / 40;
    return p[1] > river[i][1] + (river[i + 1][1] - river[i][1]) * k;
  };
  return line.some((p) => over(p) !== over(line[0]));
};

export const nodes = new Map<string, Point>([["c", MIDDLE]]);
for (let ring = 1; ring <= 4; ring++)
  for (let k = 0; k < SPOKES; k += ring === 1 ? 2 : 1) nodes.set(`${ring}-${k}`, place(ring, k));

/** The streets that have a bridge. */
const BRIDGES = ["1-2 2-2", "2-4 3-4", "4-0 4-1", "4-4 4-5"];

const make = (a: string, b: string, line: Point[], ring: number): Street => ({
  id: `${a} ${b}`,
  a,
  b,
  line,
  long: lengthOf(line),
  ring,
});
const every: Street[] = [];
for (let ring = 1; ring <= 4; ring++) {
  const step = ring === 1 ? 2 : 1;
  for (let k = 0; k < SPOKES; k += step) {
    const bend = Array.from({ length: 9 }, (_, i) => place(ring, k + (i / 8) * step));
    every.push(make(`${ring}-${k}`, `${ring}-${(k + step) % SPOKES}`, bend, ring));
  }
}
for (let k = 0; k < SPOKES; k++) {
  const stops = k % 2 ? ["2", "3", "4"] : ["c", "1", "2", "3", "4"];
  stops.slice(1).forEach((to, i) => {
    const a = stops[i] === "c" ? "c" : `${stops[i]}-${k}`;
    const from = nodes.get(a) as Point;
    const end = nodes.get(`${to}-${k}`) as Point;
    // Points on the way, so that a crossing with the river is found.
    const line = Array.from(
      { length: 7 },
      (_, n): Point => [
        round(from[0] + ((end[0] - from[0]) * n) / 6),
        round(from[1] + ((end[1] - from[1]) * n) / 6),
      ],
    );
    every.push(make(a, `${to}-${k}`, line, 0));
  });
}
export const streets = every.filter((s) => !crosses(s.line) || BRIDGES.includes(s.id));
/** Every street the river cuts, for choosing the bridges. */
export const wet = every.filter((s) => crosses(s.line)).map((s) => s.id);

/** Roads that leave town, and lanes inside the blocks. Nobody delivers there, so they are only drawn. */
export const roadsOut: Point[][] = Array.from({ length: SPOKES }, (_, k) => [
  place(4, k),
  place(4, k + 0.15, 620),
  place(4, k, 1100),
]);
/** No lanes where the two parks are. */
const PARKS = [8, 20, 14];
export const lanes: Point[][] = [2, 3]
  .flatMap((ring) =>
    Array.from({ length: SPOKES }, (_, k) => [place(ring, k + 0.5), place(ring + 1, k + 0.5)]),
  )
  .filter((line, i) => !crosses(line) && !PARKS.includes(i));

/** A block between two rings and two roads. */
export const block = (inner: number, outer: number, from: number, to: number) => {
  const steps = Array.from({ length: 13 }, (_, i) => from + ((to - from) * i) / 12);
  return `${pathOf([...steps.map((k) => place(inner, k)), ...steps.reverse().map((k) => place(outer, k))])}Z`;
};

const RINGS = ["", "Market Ring", "Lantern Street", "Weavers Row", "Ring Road"];
const ROADS = [
  "Alder Road",
  "Ferry Road",
  "Brickfield Road",
  "Orchard Road",
  "Saltgate",
  "Mill Road",
  "Heron Road",
  "Priory Road",
  "Northgate",
  "Quarry Road",
  "Beacon Road",
  "Chapel Road",
];
/** An address that fits the place: half of them on the rings, half on the roads. */
export const address = (id: string) => {
  if (id === "c") return "Market Square 1";
  const [ring, spoke] = id.split("-").map(Number);
  return (ring + spoke) % 2
    ? `${RINGS[ring]} ${spoke * 8 + 5}`
    : `${ROADS[spoke]} ${ring * 22 - 4}`;
};

const cache = new Map<string, Point[]>();
/** The shortest way through the streets. */
export const route = (from: string, to: string): Point[] => {
  const key = `${from} ${to}`;
  const known = cache.get(key);
  if (known) return known;
  const far = new Map<string, number>([[from, 0]]);
  const back = new Map<string, Street>();
  const open = new Set([from]);
  while (open.size) {
    const now = [...open].reduce((a, b) => ((far.get(a) ?? 0) <= (far.get(b) ?? 0) ? a : b));
    open.delete(now);
    if (now === to) break;
    for (const s of streets) {
      if (s.a !== now && s.b !== now) continue;
      const next = s.a === now ? s.b : s.a;
      const d = (far.get(now) ?? 0) + s.long;
      if (d < (far.get(next) ?? Number.POSITIVE_INFINITY)) {
        far.set(next, d);
        back.set(next, s);
        open.add(next);
      }
    }
  }
  const line: Point[] = [];
  let at = to;
  while (at !== from) {
    const s = back.get(at);
    if (!s) break;
    const piece = s.b === at ? s.line : [...s.line].reverse();
    line.unshift(...(line.length ? piece.slice(0, -1) : piece));
    at = s.a === at ? s.b : s.a;
  }
  if (!line.length) line.push(nodes.get(from) as Point);
  cache.set(key, line);
  return line;
};
