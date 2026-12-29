/** Ravelstow: a small made-up town, its roads, the ten stops, and the sums that plan a round. */

export type Point = readonly [number, number];

/** One unit on the map is five metres. */
const KM = 0.005;
/** Town driving at 24 km/h, and four minutes at each door. */
export const MINUTES_PER_KM = 2.5;
export const MINUTES_PER_DROP = 4;
/** The van leaves at seven. Times are minutes after midnight. */
export const START = 7 * 60;

const NODES: Record<string, Point> = {
  a0: [48, 142],
  A: [160, 84],
  a1: [268, 74],
  H: [398, 108],
  a3: [548, 58],
  F: [672, 66],
  a4: [776, 96],
  D: [912, 122],
  b0: [44, 262],
  b1: [226, 206],
  b2: [404, 206],
  J: [566, 196],
  b4: [742, 218],
  b5: [952, 246],
  E: [78, 398],
  c1: [236, 392],
  base: [410, 378],
  c3: [586, 346],
  c4: [762, 386],
  B: [934, 408],
  d0: [128, 530],
  C: [262, 520],
  d2: [398, 552],
  G: [522, 536],
  d3: [628, 512],
  I: [776, 538],
  d5: [896, 520],
};

/** Every road the van may use. Bridges: b0 to E, J to c3, b5 to B. */
const ROADS = [
  ["b0", "a0", "A", "a1", "H", "a3", "F", "a4", "D", "b5"],
  ["b0", "b1", "b2", "J", "b4", "b5"],
  ["b0", "E", "d0", "C", "d2", "G", "d3", "I", "d5", "B", "b5"],
  ["E", "c1", "base", "c3", "c4", "B"],
  ["a1", "b1"],
  ["H", "b2"],
  ["a3", "J", "c3", "d3"],
  ["a4", "b4"],
  ["c1", "C"],
  ["base", "d2"],
  ["c4", "I"],
];

export type Stop = {
  id: string;
  name: string;
  street: string;
  who: string;
  load: string;
  note: string;
  /** The time window, in minutes after midnight. */
  from: number;
  to: number;
};

const at = (h: number, m: number) => h * 60 + m;

/** Lettered in the order the orders were phoned in. */
export const STOPS: Stop[] = [
  {
    id: "A",
    name: "Larkfield Café",
    street: "3 Osier Lane",
    who: "Leilani",
    load: "2 bread trays",
    note: "Side door, ring twice",
    from: at(7, 30),
    to: at(8, 15),
  },
  {
    id: "B",
    name: "Tidemill Hotel",
    street: "1 Sluice Road",
    who: "Anselm",
    load: "3 bread trays, 4 vases",
    note: "Kitchen is round the back",
    from: at(7, 0),
    to: at(7, 40),
  },
  {
    id: "C",
    name: "Corner Pantry",
    street: "58 Fuller Rise",
    who: "Yusra",
    load: "1 bread tray",
    note: "Leave the empty crates",
    from: at(7, 30),
    to: at(8, 30),
  },
  {
    id: "D",
    name: "Hilltop Tearoom",
    street: "9 Beacon Way",
    who: "Gethin",
    load: "1 bread tray, 1 cake box",
    note: "Mind the step",
    from: at(7, 15),
    to: at(8, 0),
  },
  {
    id: "E",
    name: "Withy House Hotel",
    street: "20 Withy Bank",
    who: "Noelani",
    load: "2 bread trays, 6 vases",
    note: "Reception signs for flowers",
    from: at(7, 45),
    to: at(8, 30),
  },
  {
    id: "F",
    name: "Brindle Coffee",
    street: "14 Upper Parade",
    who: "Hyun-woo",
    load: "1 bread tray",
    note: "Opens at half past seven",
    from: at(7, 20),
    to: at(8, 0),
  },
  {
    id: "G",
    name: "The Long Table",
    street: "77 Mercy Street",
    who: "Paulo",
    load: "4 bread trays",
    note: "Loading bay on the left",
    from: at(7, 0),
    to: at(7, 30),
  },
  {
    id: "H",
    name: "Finch Deli",
    street: "31 Upper Parade",
    who: "Siobhán",
    load: "2 bread trays",
    note: "Knock on the window",
    from: at(7, 30),
    to: at(8, 10),
  },
  {
    id: "I",
    name: "Garrick Rooms",
    street: "5 Cooperage Yard",
    who: "Ravindra",
    load: "2 cake boxes, 8 vases",
    note: "Lift to the first floor",
    from: at(7, 0),
    to: at(7, 35),
  },
  {
    id: "J",
    name: "Sorrel Farm Shop",
    street: "12 Bridge Foot",
    who: "Zofia",
    load: "2 bread trays",
    note: "Shutter is up from seven",
    from: at(7, 25),
    to: at(8, 5),
  },
];

export const STOP = Object.fromEntries(STOPS.map((x) => [x.id, x])) as Record<string, Stop>;
export const PHONED = STOPS.map((x) => x.id);
export const BASE = "base";
export const where = (id: string) => NODES[id];

/* ---------- roads ---------- */

const span = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const lengthOf = (line: Point[]) =>
  line.reduce((sum, p, i) => (i ? sum + span(line[i - 1], p) : 0), 0);

/** A smooth curve through four points, the part between the middle two. */
function bend(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const one = (i: 0 | 1) =>
    0.5 *
    (2 * p1[i] +
      (p2[i] - p0[i]) * t +
      (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t +
      (3 * p1[i] - p0[i] - 3 * p2[i] + p3[i]) * t * t * t);
  return [one(0), one(1)];
}

const PIECES = 8;
const edges = new Map<string, Point[]>();
const next = new Map<string, Map<string, number>>();

for (const road of ROADS) {
  for (let i = 0; i + 1 < road.length; i++) {
    const [p0, p1, p2, p3] = [
      road[i - 1] ?? road[i],
      road[i],
      road[i + 1],
      road[i + 2] ?? road[i + 1],
    ];
    const line = Array.from({ length: PIECES + 1 }, (_, k) =>
      bend(NODES[p0], NODES[p1], NODES[p2], NODES[p3], k / PIECES),
    );
    edges.set(`${p1}>${p2}`, line);
    edges.set(`${p2}>${p1}`, [...line].reverse());
    for (const [a, b] of [
      [p1, p2],
      [p2, p1],
    ]) {
      if (!next.has(a)) next.set(a, new Map());
      next.get(a)?.set(b, lengthOf(line));
    }
  }
}

const draw = (line: Point[]) =>
  line.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("");

/** The roads as one drawable path. */
export const ROAD_PATH = ROADS.map((road) =>
  draw(road.slice(1).flatMap((b, i) => edges.get(`${road[i]}>${b}`) ?? [])),
).join("");

/** Shortest way along the roads from one place to all others. */
function reach(from: string) {
  const far = new Map([[from, 0]]);
  const via = new Map<string, string>();
  const open = new Set([from]);
  while (open.size) {
    const here = [...open].reduce((a, b) => ((far.get(a) ?? 0) <= (far.get(b) ?? 0) ? a : b));
    open.delete(here);
    for (const [there, d] of next.get(here) ?? []) {
      const total = (far.get(here) ?? 0) + d;
      if (total < (far.get(there) ?? Number.POSITIVE_INFINITY)) {
        far.set(there, total);
        via.set(there, here);
        open.add(there);
      }
    }
  }
  return { far, via };
}

const REACH = Object.fromEntries([BASE, ...PHONED].map((id) => [id, reach(id)]));

/** Road distance in kilometres, to the nearest ten metres. */
export const km = (a: string, b: string) => Math.round((REACH[a].far.get(b) ?? 0) * KM * 100) / 100;

function nodesBetween(a: string, b: string) {
  const list = [b];
  while (list[0] !== a) list.unshift(REACH[a].via.get(list[0]) ?? a);
  return list;
}

/* ---------- the round ---------- */

export const roundKm = (order: string[]) => {
  const all = [BASE, ...order, BASE];
  return Math.round(all.slice(1).reduce((sum, b, i) => sum + km(all[i], b), 0) * 100) / 100;
};

export type Visit = { id: string; arrive: number; late: number };

/** Drives the round: waits when early, counts the minutes when late. */
export function schedule(order: string[]) {
  let clock = START;
  let here = BASE;
  const visits: Visit[] = order.map((id) => {
    clock = Math.max(clock + km(here, id) * MINUTES_PER_KM, STOP[id].from);
    const arrive = Math.round(clock);
    clock += MINUTES_PER_DROP;
    here = id;
    return { id, arrive, late: Math.max(0, arrive - STOP[id].to) };
  });
  const home = Math.round(clock + km(here, BASE) * MINUTES_PER_KM);
  return {
    visits,
    home,
    minutes: home - START,
    km: roundKm(order),
    late: visits.filter((v) => v.late > 0).length,
  };
}

/** Always drive to the nearest stop that is left. */
export function nearest(ids: string[]) {
  const left = [...ids];
  const order: string[] = [];
  let here = BASE;
  while (left.length) {
    left.sort((a, b) => km(here, a) - km(here, b) || a.localeCompare(b));
    here = left.shift() as string;
    order.push(here);
  }
  return order;
}

/** 2-opt: turn a stretch of the round around whenever that makes it shorter. */
export function uncross(start: string[]) {
  let order = start;
  let better = true;
  while (better) {
    better = false;
    for (let i = 0; i < order.length - 1; i++) {
      for (let j = i + 1; j < order.length; j++) {
        const turned = [
          ...order.slice(0, i),
          ...order.slice(i, j + 1).reverse(),
          ...order.slice(j + 1),
        ];
        if (roundKm(turned) < roundKm(order) - 0.001) {
          order = turned;
          better = true;
        }
      }
    }
  }
  return order;
}

/** A short round, driven in the direction that keeps more time windows. */
export function plan(ids: string[]) {
  const there = uncross(nearest(ids));
  const back = [...there].reverse();
  const cost = (order: string[]) => {
    const s = schedule(order);
    return s.visits.reduce((sum, v) => sum + v.late, 0) * 1000 + s.minutes;
  };
  return cost(back) < cost(there) ? back : there;
}

/* ---------- the line ---------- */

const SAMPLES = 360;
const GAP = 9;

/** Evenly spaced points along a line. */
function even(line: Point[], count: number): Point[] {
  const step = lengthOf(line) / (count - 1);
  const out: Point[] = [line[0]];
  let left = step;
  for (let i = 1; i < line.length; i++) {
    let from = line[i - 1];
    let d = span(from, line[i]);
    while (d >= left && out.length < count - 1) {
      const t = left / d;
      from = [from[0] + (line[i][0] - from[0]) * t, from[1] + (line[i][1] - from[1]) * t];
      out.push(from);
      d -= left;
      left = step;
    }
    left -= d;
  }
  while (out.length < count) out.push(line[line.length - 1]);
  return out;
}

/** The driven line: it follows the roads, and lies side by side with itself where a road is used twice. */
export function trace(order: string[]): Point[] {
  const all = [BASE, ...order, BASE];
  const nodes = all.slice(1).flatMap((b, i) => nodesBetween(all[i], b).slice(1));
  const steps = nodes.map((b, i) => [nodes[i - 1] ?? BASE, b] as const).filter(([a, b]) => a !== b);
  const key = (a: string, b: string) => (a < b ? `${a}>${b}` : `${b}>${a}`);
  const uses = new Map<string, number>();
  for (const [a, b] of steps) uses.set(key(a, b), (uses.get(key(a, b)) ?? 0) + 1);
  const taken = new Map<string, number>();

  const line: Point[] = [NODES[BASE]];
  for (const [a, b] of steps) {
    const k = key(a, b);
    const n = uses.get(k) ?? 1;
    const slot = taken.get(k) ?? 0;
    taken.set(k, slot + 1);
    const side = (slot - (n - 1) / 2) * Math.min(GAP, 58 / n) * (a < b ? 1 : -1);
    const road = edges.get(`${a}>${b}`) as Point[];
    for (let i = 1; i < road.length - 1; i++) {
      const [p, q] = [road[i - 1], road[i + 1]];
      const d = span(p, q);
      line.push([road[i][0] - ((q[1] - p[1]) / d) * side, road[i][1] + ((q[0] - p[0]) / d) * side]);
    }
  }
  line.push(NODES[BASE]);
  return even(line, SAMPLES);
}

/** Draws points as one soft line, each corner rounded through its midpoint. */
export function soft(line: Point[]) {
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(line[0][0])} ${f(line[0][1])}`;
  for (let i = 1; i < line.length - 1; i++) {
    const [p, q] = [line[i], line[i + 1]];
    d += `Q${f(p[0])} ${f(p[1])} ${f((p[0] + q[0]) / 2)} ${f((p[1] + q[1]) / 2)}`;
  }
  const end = line[line.length - 1];
  return `${d}L${f(end[0])} ${f(end[1])}`;
}

export const PLANNED = plan(PHONED);

export const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
