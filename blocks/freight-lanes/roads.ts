// The junction as plain geometry. World units are roughly metres times three, y points north, traffic keeps right.
// Everything is drawn once for a truck coming from the south and turned a quarter for the other three arms.

export type Pt = [number, number];
export type Arm = 0 | 1 | 2 | 3; // south, east, north, west
export type Level = 0 | 1 | 2; // north to south road, slip roads, east to west road on top
export type Lane = { from: Arm; to: Arm; pts: Pt[]; level: Level[] };

export const STEP = 7;
const FAR = 1500;
const OUTER = 23.5;
const INNER = 12;

const turn = ([x, y]: Pt, k: number): Pt =>
  k === 0 ? [x, y] : k === 1 ? [-y, x] : k === 2 ? [-x, -y] : [y, -x];

const polar = (deg: number, r: number): Pt => [
  Math.cos((deg * Math.PI) / 180) * r,
  Math.sin((deg * Math.PI) / 180) * r,
];

/** A smooth line through the points, cut into equal steps. */
function through(keys: Pt[]): Pt[] {
  const dense: Pt[] = [];
  for (let i = 0; i < keys.length - 1; i++) {
    const p0 = keys[Math.max(0, i - 1)];
    const p1 = keys[i];
    const p2 = keys[i + 1];
    const p3 = keys[Math.min(keys.length - 1, i + 2)];
    const gap = (a: Pt, b: Pt) => Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])) ** 0.5;
    const d1 = gap(p0, p1);
    const d2 = gap(p1, p2);
    const d3 = gap(p2, p3);
    const m = (axis: 0 | 1) => [
      p2[axis] - p1[axis] + d2 * ((p1[axis] - p0[axis]) / d1 - (p2[axis] - p0[axis]) / (d1 + d2)),
      p2[axis] - p1[axis] + d2 * ((p3[axis] - p2[axis]) / d3 - (p3[axis] - p1[axis]) / (d2 + d3)),
    ];
    const [mx1, mx2] = m(0);
    const [my1, my2] = m(1);
    for (let j = 0; j < 40; j++) {
      const t = j / 40;
      const a = 2 * t ** 3 - 3 * t ** 2 + 1;
      const b = t ** 3 - 2 * t ** 2 + t;
      const c = -2 * t ** 3 + 3 * t ** 2;
      const d = t ** 3 - t ** 2;
      dense.push([
        a * p1[0] + b * mx1 + c * p2[0] + d * mx2,
        a * p1[1] + b * my1 + c * p2[1] + d * my2,
      ]);
    }
  }
  dense.push(keys[keys.length - 1]);
  const out: Pt[] = [dense[0]];
  let left = STEP;
  for (let i = 1; i < dense.length; i++) {
    let [ax, ay] = dense[i - 1];
    const [bx, by] = dense[i];
    let len = Math.hypot(bx - ax, by - ay);
    while (len >= left) {
      ax += ((bx - ax) * left) / len;
      ay += ((by - ay) * left) / len;
      out.push([ax, ay]);
      len -= left;
      left = STEP;
    }
    left -= len;
  }
  return out;
}

const STRAIGHT = (x: number): Pt[] => [
  [x, -FAR],
  [x, FAR],
];
const RIGHT: Pt[] = [
  [OUTER, -FAR],
  [OUTER, -900],
  [27, -770],
  [48, -640],
  [120, -480],
  [286, -286],
  [480, -120],
  [640, -48],
  [770, -27],
  [900, -OUTER],
  [FAR, -OUTER],
];
// The left turn swings three quarters of the way round, always a little wider, so no two slip roads ever meet.
const LEFT: Pt[] = [
  [OUTER, -FAR],
  [OUTER, -600],
  [27, -480],
  [38, -370],
  [52, -280],
  [78, -190],
  [124, -98],
  polar(0, 176),
  polar(24, 203),
  polar(46, 230),
  polar(68, 256),
  polar(90, 284),
  polar(112, 310),
  polar(134, 338),
  polar(152, 376),
  [-432, 98],
  [-540, 50],
  [-660, 29],
  [-780, OUTER],
  [-FAR, OUTER],
];

const own = (k: number): Level => (k % 2 ? 2 : 0);

function lane(k: Arm, kind: "straight" | "right" | "left", inner = false): Lane {
  const base =
    kind === "straight"
      ? through(STRAIGHT(inner ? INNER : OUTER))
      : through(kind === "right" ? RIGHT : LEFT);
  const to = ((k + (kind === "straight" ? 2 : kind === "right" ? 1 : 3)) % 4) as Arm;
  const level = base.map(([x, y]): Level => {
    if (kind === "straight") return own(k);
    if (x < 90 && y < (kind === "right" ? -640 : -175) && x > 0) return own(k);
    if (kind === "right" ? x > 640 && y > -60 : x < -535) return own(to);
    return 1;
  });
  return { from: k, to, pts: base.map((p) => turn(p, k)), level };
}

const arms: Arm[] = [0, 1, 2, 3];
/** Every way through the junction. Index: arm * 4 + inner straight, outer straight, right, left. */
export const LANES: Lane[] = arms.flatMap((k) => [
  lane(k, "straight", true),
  lane(k, "straight"),
  lane(k, "right"),
  lane(k, "left"),
]);

export const laneFor = (from: Arm, to: Arm) => {
  const way = (to - from + 4) % 4;
  return from * 4 + (way === 2 ? 1 : way === 1 ? 2 : 3);
};
