/*
 * The marble run as plain numbers: every rail is a line of points and the side the marbles are on.
 * The same rails are drawn by scene.tsx and rolled on by world.ts. One unit is one CSS pixel on a
 * page of 1440.
 */
export type Point = [number, number];

export type Rail = {
  id: string;
  pts: Point[];
  /** Which side of the line, looking along it, the marbles are on: 1 is left, -1 is right. */
  up: 1 | -1;
  /** The marbles stop at the end of the rail instead of leaving it. */
  stop?: boolean;
  /** From this x on the two wires stand further apart: small marbles fall between them. */
  wide?: number;
  /** The point after which the rail runs inside the glass tube and is not drawn. */
  tube?: number;
  /** The first and the last point of a loop in the rail. */
  loop?: [number, number];
  /** A chime bar with its place in the scale. */
  note?: number;
};

/** A straight piece that turns about its middle. Angles in degrees, clockwise. */
export type Piece = { id: string; x: number; y: number; half: number; up: 1 | -1 };
export type Switch = Piece & { ends: [number, number]; start: 0 | 1; name: string; says: string[] };

export type Track = {
  kind: "wide" | "compact";
  width: number;
  height: number;
  rails: Rail[];
  switches: Switch[];
  seesaw: Piece & { rest: number };
  bell: { x: number; y: number; r: number };
  lift: { x: number; low: number; high: number };
  /** The glass tube, from its closed end to its mouth. */
  tube: { x: number; y: number; to: number; yTo: number };
  /** Where a marble may be dropped by hand. */
  drop: [number, number];
};

export const BIG = 23;
export const SMALL = 14;
export const JOBS = 12;

function pen(x: number, y: number) {
  const pts: Point[] = [[x, y]];
  const last = () => pts[pts.length - 1];
  const run = (length: number, at: (t: number) => Point) => {
    const n = Math.max(2, Math.round(length / 3));
    for (let i = 1; i <= n; i++) pts.push(at(i / n));
    return self;
  };
  const self = {
    pts,
    line(tx: number, ty: number) {
      const [ax, ay] = last();
      return run(Math.hypot(tx - ax, ty - ay), (t) => [ax + (tx - ax) * t, ay + (ty - ay) * t]);
    },
    curve(b: Point, c: Point, d: Point) {
      const a = last();
      const at = (t: number, i: 0 | 1) => {
        const u = 1 - t;
        return u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i];
      };
      return run(Math.hypot(d[0] - a[0], d[1] - a[1]) * 1.2, (t) => [at(t, 0), at(t, 1)]);
    },
    /** Part of a circle, angles in degrees, 0 to the right and 90 down. */
    arc(cx: number, cy: number, r: number, from: number, to: number) {
      const rad = Math.PI / 180;
      return run(Math.abs(to - from) * rad * r, (t) => {
        const a = (from + (to - from) * t) * rad;
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      });
    },
    /** A full loop for a marble that comes from the right, pulled apart like a spring. */
    loop(r: number, drift: number) {
      const [cx, by] = last();
      return run(2 * Math.PI * r, (t) => {
        const a = t * 2 * Math.PI;
        return [cx - r * Math.sin(a) - drift * t, by - r + r * Math.cos(a)];
      });
    },
  };
  return self;
}

const START = pen(1350, 128).line(1212, 148).pts;
const plunge = pen(1118, 212).curve([1058, 222], [1030, 392], [930, 392]);
const LOOP: [number, number] = [plunge.pts.length, 0];
plunge.loop(64, 30);
LOOP[1] = plunge.pts.length;
plunge.line(804, 397);
const HOOK = pen(716, 300).line(716, 408).arc(788, 408, 72, 180, 90).line(884, 496).pts;

const shared: Rail[] = [
  { id: "start", pts: START, up: -1 },
  { id: "plunge", pts: plunge.pts, up: -1, loop: LOOP },
  { id: "hook", pts: HOOK, up: 1 },
  { id: "bar-1", pts: pen(1310, 242).line(1222, 260).pts, up: -1, note: 0 },
  { id: "bar-2", pts: pen(1132, 304).line(1222, 328).pts, up: 1, note: 1 },
  { id: "bar-3", pts: pen(1322, 378).line(1214, 400).pts, up: -1, note: 2 },
  { id: "bar-4", pts: pen(1128, 448).line(1206, 464).pts, up: 1, note: 3 },
];

const switches: Switch[] = [
  {
    id: "upper",
    x: 1158,
    y: 180,
    half: 54,
    up: 1,
    ends: [-18, 18],
    start: 0,
    name: "Upper switch",
    says: ["to the loop", "to the chimes"],
  },
  {
    id: "lower",
    x: 1122,
    y: 572,
    half: 54,
    up: 1,
    ends: [18, -18],
    start: 0,
    name: "Lower switch",
    says: ["to the bell", "straight down"],
  },
];

const TUBE = 62;

export const wide: Track = {
  kind: "wide",
  width: 1440,
  height: 800,
  rails: [
    ...shared,
    {
      id: "home",
      pts: pen(1330, 330)
        .line(1330, 633)
        .arc(1278, 633, 52, 0, 90)
        .line(800, 716)
        .line(TUBE + BIG, 727).pts,
      up: -1,
      stop: true,
      wide: 800,
      tube: 652,
    },
    {
      id: "back",
      pts: pen(742, 736).arc(764, 736, 18, 180, 90).line(1340, 772).pts,
      up: 1,
      stop: true,
    },
  ],
  switches,
  seesaw: { id: "seesaw", x: 982, y: 526, half: 86, up: 1, rest: -7 },
  bell: { x: 1212, y: 616, r: 22 },
  lift: { x: 1376, low: 772, high: 130 },
  tube: { x: TUBE, y: 727, to: 652, yTo: 718 },
  drop: [775, 1310],
};

/** Phones and tablets: the same run seen in a mirror, with one more turn so the tube lies below. */
const flip = (x: number) => 1408 - x;
const TOP = 84;
const mirrored = (rail: Rail): Rail => ({
  ...rail,
  up: -rail.up as 1 | -1,
  pts: rail.pts.map(([x, y]) => [flip(x), y - TOP]),
});
const turned = <T extends Piece>(p: T): T => ({ ...p, x: flip(p.x), y: p.y - TOP });

export const compact: Track = {
  kind: "compact",
  width: 720,
  height: 776,
  rails: [
    ...shared.map(mirrored),
    {
      id: "round",
      pts: pen(78, 246).line(78, 549).arc(130, 549, 52, 180, 90).line(626, 634).pts,
      up: 1,
      wide: 536,
    },
    {
      id: "home",
      pts: pen(704, 604)
        .line(704, 700)
        .arc(652, 700, 52, 0, 90)
        .line(20 + BIG, 762).pts,
      up: -1,
      stop: true,
      tube: 610,
    },
    {
      id: "back",
      pts: pen(620, 644).line(620, 652).arc(602, 652, 18, 0, 90).line(68, 688).pts,
      up: -1,
      stop: true,
    },
  ],
  switches: switches.map((s) => ({ ...turned(s), ends: [-s.ends[0], -s.ends[1]] })),
  seesaw: { ...turned(wide.seesaw), rest: 7 },
  bell: { x: flip(1212), y: 616 - TOP, r: 22 },
  lift: { x: 32, low: 688, high: 130 - TOP },
  tube: { x: 20, y: 762, to: 610, yTo: 753 },
  drop: [98, 600],
};
