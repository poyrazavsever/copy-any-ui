/* One invented town, one scale: every distance, height and time is measured on this drawing. */
export const MAP = { w: 1440, h: 660, pxPerKm: 152 };

const BOATHOUSE: Point = [782, 462];
type Point = [number, number];

const LOOPS: { id: string; name: string; say: string; via: Point[] }[] = [
  {
    id: "river",
    name: "River loop",
    say: "Up one bank and down the other",
    via: [
      [744, 400],
      [728, 325],
      [752, 255],
      [800, 205],
      [862, 188],
      [912, 214],
      [902, 276],
      [864, 340],
      [868, 410],
      [890, 458],
      [856, 500],
    ],
  },
  {
    id: "bridges",
    name: "Two bridges",
    say: "Through the old streets",
    via: [
      [744, 400],
      [728, 325],
      [752, 255],
      [800, 205],
      [862, 188],
      [940, 172],
      [1030, 168],
      [1084, 214],
      [1072, 282],
      [1090, 350],
      [1052, 424],
      [976, 440],
      [890, 458],
      [856, 500],
    ],
  },
  {
    id: "hill",
    name: "Larkfield Hill",
    say: "One long climb, one good view",
    via: [
      [856, 500],
      [890, 458],
      [976, 440],
      [1052, 424],
      [1120, 470],
      [1210, 478],
      [1300, 440],
      [1356, 372],
      [1374, 284],
      [1340, 208],
      [1262, 168],
      [1180, 186],
      [1122, 150],
      [1100, 88],
      [1016, 78],
      [956, 116],
      [940, 172],
      [862, 188],
      [800, 205],
      [752, 255],
      [728, 325],
      [744, 400],
    ],
  },
];

const HILL = { x: 1262, y: 176, a: 176, b: 128, top: 86, base: 7 };
const round = (n: number) => Math.round(n * 10) / 10;

export function height([x, y]: Point) {
  const d = ((x - HILL.x) / HILL.a) ** 2 + ((y - HILL.y) / HILL.b) ** 2;
  return HILL.base + HILL.top * Math.exp(-d);
}

export const CONTOURS = [20, 35, 50, 65, 80].map((m) => {
  const k = Math.sqrt(-Math.log((m - HILL.base) / HILL.top));
  return { m, cx: HILL.x, cy: HILL.y, rx: round(HILL.a * k), ry: round(HILL.b * k) };
});

/* A smooth closed line through the points, cut into short steps. */
function walk(points: Point[]) {
  const out: Point[] = [];
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n]);
    for (let s = 0; s < 14; s++) {
      const t = s / 14;
      const at = (k: 0 | 1) =>
        0.5 *
        (2 * p1[k] +
          (p2[k] - p0[k]) * t +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
          (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t ** 3);
      out.push([round(at(0)), round(at(1))]);
    }
  }
  out.push(points[0]);
  return out;
}

export const ROUTES = LOOPS.map(({ via, ...loop }) => {
  const line = walk([BOATHOUSE, ...via]);
  const sums = [0];
  for (let i = 1; i < line.length; i++) {
    sums.push(sums[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  }
  const total = sums[sums.length - 1];
  const at = (f: number): Point => {
    const want = Math.min(1, Math.max(0, f)) * total;
    let i = 1;
    while (i < sums.length - 1 && sums[i] < want) i++;
    const k = (want - sums[i - 1]) / (sums[i] - sums[i - 1] || 1);
    return [
      round(line[i - 1][0] + (line[i][0] - line[i - 1][0]) * k),
      round(line[i - 1][1] + (line[i][1] - line[i - 1][1]) * k),
    ];
  };
  const km = round(total / MAP.pxPerKm);
  const heights = Array.from({ length: 121 }, (_, i) => round(height(at(i / 120))));
  const climb = Math.round(
    heights.reduce((a, h, i) => a + Math.max(0, h - (heights[i - 1] ?? h)), 0),
  );
  return {
    ...loop,
    km,
    climb,
    top: Math.round(Math.max(...heights)),
    heights,
    at,
    d: `M${line.map((p) => p.join(" ")).join("L")}Z`,
    marks: Array.from({ length: Math.ceil(km) - 1 }, (_, i) => ({
      km: i + 1,
      at: at((i + 1) / km),
    })),
  };
});

export const START = BOATHOUSE;
export type Route = (typeof ROUTES)[number];

export const PACES = [
  { id: "easy", name: "Easy", sec: 420 },
  { id: "steady", name: "Steady", sec: 360 },
  { id: "brisk", name: "Brisk", sec: 300 },
] as const;

/* Who said they come on Tuesday, by route and then by pace. The first one leads. */
export const PEOPLE: Record<string, string[][]> = {
  river: [
    ["Ottilie", "Rashid", "Carmen", "Bev"],
    ["Joost", "Amina", "Petra"],
    ["Seung", "Hallam"],
  ],
  bridges: [
    ["Noor", "Graham", "Lindiwe"],
    ["Ayla", "Ruben", "Siobhan", "Mateus"],
    ["Femi", "Katja", "Owen"],
  ],
  hill: [
    ["Delphine", "Arturo"],
    ["Hanneke", "Callum", "Yuki"],
    ["Zoltan", "Mairi", "Emeka"],
  ],
};

export const clock = (min: number) => {
  const t = 18 * 60 + 30 + Math.floor(min + 0.001);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};
export const perKm = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
