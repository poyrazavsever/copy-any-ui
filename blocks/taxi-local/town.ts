/** The town as a small graph: twelve places, two plain corners, two drawings (wide and tall). */

export type PlaceId =
  | "netherfold"
  | "garden"
  | "school"
  | "baths"
  | "market"
  | "rugby"
  | "station"
  | "bridge"
  | "hotel"
  | "hilltop"
  | "hospital"
  | "retail";
type NodeId = PlaceId | "cross" | "corner";
type Point = readonly [number, number];
export type View = "wide" | "tall";

/** `up` says on which side of the street the name stands: [wide, tall]. */
export const PLACES: { id: PlaceId; name: string; up: readonly [boolean, boolean] }[] = [
  { id: "baths", name: "Baths", up: [true, true] },
  { id: "bridge", name: "Bridge End", up: [true, true] },
  { id: "garden", name: "Garden centre", up: [false, false] },
  { id: "hilltop", name: "Hilltop", up: [true, true] },
  { id: "hospital", name: "Hospital", up: [false, false] },
  { id: "hotel", name: "Kestrel Hotel", up: [true, false] },
  { id: "market", name: "Market", up: [true, true] },
  { id: "netherfold", name: "Netherfold", up: [true, true] },
  { id: "retail", name: "Retail park", up: [false, false] },
  { id: "rugby", name: "Rugby club", up: [false, false] },
  { id: "school", name: "School", up: [false, false] },
  { id: "station", name: "Station", up: [true, true] },
];

const AT: Record<View, Record<NodeId, Point>> = {
  wide: {
    netherfold: [100, 280],
    baths: [280, 280],
    market: [520, 280],
    cross: [700, 280],
    bridge: [880, 280],
    hospital: [1110, 280],
    garden: [100, 410],
    school: [410, 410],
    rugby: [600, 410],
    corner: [700, 410],
    retail: [1010, 410],
    station: [700, 130],
    hotel: [930, 130],
    hilltop: [1110, 130],
  },
  tall: {
    netherfold: [44, 190],
    baths: [120, 190],
    market: [170, 190],
    cross: [222, 190],
    bridge: [270, 190],
    hospital: [326, 190],
    garden: [46, 285],
    school: [120, 285],
    rugby: [194, 285],
    corner: [222, 285],
    retail: [318, 285],
    station: [222, 70],
    hotel: [274, 70],
    hilltop: [326, 70],
  },
};

export const spot = (view: View, id: NodeId) => AT[view][id];

/** Streets between neighbours, in tenths of a mile. */
const ROADS: [NodeId, NodeId, number][] = [
  ["netherfold", "baths", 7],
  ["baths", "market", 10],
  ["market", "cross", 7],
  ["cross", "bridge", 7],
  ["bridge", "hospital", 9],
  ["netherfold", "garden", 5],
  ["garden", "school", 12],
  ["baths", "school", 8],
  ["school", "rugby", 8],
  ["rugby", "corner", 4],
  ["corner", "cross", 5],
  ["cross", "station", 6],
  ["station", "hotel", 10],
  ["hotel", "hilltop", 7],
  ["hilltop", "hospital", 6],
  ["bridge", "retail", 8],
];

/** Streets that bend between two nodes in one of the drawings. */
const BENDS: Partial<Record<View, Record<string, Point[]>>> = {
  tall: { "bridge-retail": [[318, 238]], "garden-netherfold": [[44, 285]] },
};

function shortest(from: PlaceId, to: PlaceId) {
  const far = new Map<NodeId, number>([[from, 0]]);
  const back = new Map<NodeId, NodeId>();
  const open = new Set<NodeId>([from]);
  while (open.size) {
    const at = [...open].reduce((a, b) => ((far.get(b) ?? 0) < (far.get(a) ?? 0) ? b : a));
    open.delete(at);
    for (const [a, b, d] of ROADS) {
      if (a !== at && b !== at) continue;
      const next = a === at ? b : a;
      const sum = (far.get(at) ?? 0) + d;
      if (sum < (far.get(next) ?? Number.POSITIVE_INFINITY)) {
        far.set(next, sum);
        back.set(next, at);
        open.add(next);
      }
    }
  }
  const nodes: NodeId[] = [to];
  while (nodes[0] !== from) {
    const before = back.get(nodes[0]);
    if (!before) break;
    nodes.unshift(before);
  }
  return { nodes, tenths: far.get(to) ?? 0 };
}

export const tenthsBetween = (from: PlaceId, to: PlaceId) => shortest(from, to).tenths;
export const milesTenths = (tenths: number) => (tenths / 10).toFixed(1);

export type Track = { d: string; points: Point[]; lengths: number[]; total: number };

/** The route as a fine polyline with rounded corners, so the car can follow it exactly. */
export function trackFor(view: View, from: PlaceId, to: PlaceId): Track {
  const { nodes } = shortest(from, to);
  const raw: Point[] = [];
  nodes.forEach((id, i) => {
    const last = nodes[i - 1];
    if (last) {
      const bends = BENDS[view]?.[[last, id].sort().join("-")];
      if (bends) raw.push(...(last < id ? bends : [...bends].reverse()));
    }
    raw.push(AT[view][id]);
  });

  const radius = view === "wide" ? 16 : 9;
  const points: Point[] = [raw[0]];
  for (let i = 1; i < raw.length - 1; i++) {
    const [a, b, c] = [raw[i - 1], raw[i], raw[i + 1]];
    const toA = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const toC = Math.hypot(c[0] - b[0], c[1] - b[1]);
    if (toA < 0.5 || toC < 0.5) continue;
    const r = Math.min(radius, toA / 2, toC / 2);
    const p: Point = [b[0] + ((a[0] - b[0]) / toA) * r, b[1] + ((a[1] - b[1]) / toA) * r];
    const q: Point = [b[0] + ((c[0] - b[0]) / toC) * r, b[1] + ((c[1] - b[1]) / toC) * r];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      const u = 1 - t;
      points.push([
        u * u * p[0] + 2 * u * t * b[0] + t * t * q[0],
        u * u * p[1] + 2 * u * t * b[1] + t * t * q[1],
      ]);
    }
  }
  points.push(raw[raw.length - 1]);

  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    lengths.push(lengths[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const d = points.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("");
  return { d, points, lengths, total: lengths[lengths.length - 1] };
}

function along({ points, lengths, total }: Track, length: number): Point {
  const at = Math.min(Math.max(length, 0), total);
  let i = 1;
  while (i < lengths.length - 1 && lengths[i] < at) i++;
  const span = lengths[i] - lengths[i - 1] || 1;
  const t = (at - lengths[i - 1]) / span;
  const [a, b] = [points[i - 1], points[i]];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

/** Position and heading of the car, `t` from 0 to 1. The heading looks a little ahead and behind. */
export function carAt(track: Track, t: number, size = 1) {
  const at = track.total * t;
  const [x, y] = along(track, at);
  const back = along(track, at - 9);
  const front = along(track, at + 9);
  const turn = (Math.atan2(front[1] - back[1], front[0] - back[0]) * 180) / Math.PI;
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${size.toFixed(2)})`;
}
