/**
 * Five body parts, each drawn with one line in a 300 x 480 box.
 * A figure is a function of its pose: 0 is the panel at rest, 1 is the panel open.
 */
export type FigureName = "back" | "neck" | "knee" | "foot" | "hand";

type Point = readonly [number, number];
export type Drawing = { lines: string[]; spot: Point };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const smooth = (from: number, to: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const turn = ([x, y]: Point, [cx, cy]: Point, degrees: number): Point => {
  const a = (degrees * Math.PI) / 180;
  const dx = x - cx;
  const dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};

/** Leans everything above `base` along an arc, as a spine does. Positive leans right. */
const lean = ([x, y]: Point, [bx, by]: Point, length: number, degrees: number): Point => {
  const k = (degrees * Math.PI) / 180;
  const h = by - y;
  if (h <= 0 || Math.abs(k) < 0.001) return [x, y];
  const a = (k * h) / length;
  const r = length / k;
  const d = x - bx;
  return [bx + r * (1 - Math.cos(a)) + d * Math.cos(a), by - r * Math.sin(a) + d * Math.sin(a)];
};

/** One soft line through all points (centripetal Catmull-Rom, written as Bezier curves). */
const line = (p: Point[]) => {
  const n = (v: number) => v.toFixed(1);
  const gap = (a: Point, b: Point) => Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])) || 0.001;
  let d = `M${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const b = p[i];
    const c = p[i + 1];
    const a = p[i - 1] ?? b;
    const e = p[i + 2] ?? c;
    const d1 = gap(a, b);
    const d2 = gap(b, c);
    const d3 = gap(c, e);
    const from = (k: 0 | 1) =>
      a === b
        ? b[k]
        : (d1 * d1 * c[k] - d2 * d2 * a[k] + (2 * d1 * d1 + 3 * d1 * d2 + d2 * d2) * b[k]) /
          (3 * d1 * (d1 + d2));
    const to = (k: 0 | 1) =>
      e === c
        ? c[k]
        : (d3 * d3 * b[k] - d2 * d2 * e[k] + (2 * d3 * d3 + 3 * d3 * d2 + d2 * d2) * c[k]) /
          (3 * d3 * (d3 + d2));
    d += `C${n(from(0))} ${n(from(1))} ${n(to(0))} ${n(to(1))} ${n(c[0])} ${n(c[1])}`;
  }
  return d;
};

const mirror = (p: Point[]): Point[] => p.map(([x, y]): Point => [300 - x, y]).reverse();

/* Seen from behind: hip, waist, under the arm, round the hand, shoulder, neck, head, and back down. */
const BACK_LEFT: Point[] = [
  [93, 474],
  [91, 432],
  [103, 372],
  [106, 335],
  [96, 275],
  [88, 232],
  [82, 222],
  [77, 234],
  [72, 290],
  [63, 352],
  [58, 400],
  [51, 419],
  [42, 419],
  [36, 400],
  [40, 345],
  [44, 285],
  [44, 215],
  [56, 172],
  [88, 152],
  [122, 138],
  [131, 118],
  [129, 98],
  [116, 74],
  [118, 36],
];
const BACK: Point[] = [...BACK_LEFT, [150, 16], ...mirror(BACK_LEFT)];
const SPINE: Point[] = [
  [150, 160],
  [150, 230],
  [150, 300],
  [150, 360],
  [150, 418],
];

const back = (t: number): Drawing => {
  const pose = (p: Point) => lean(p, [150, 440], 420, mix(24, 0, t));
  return { lines: [line(BACK.map(pose)), line(SPINE.map(pose))], spot: pose([150, 345]) };
};

const NECK: Point[] = [
  [226, 474],
  [204, 424],
  [176, 392],
  [168, 350],
  [170, 318],
  [186, 306],
  [212, 306],
  [224, 294],
  [222, 280],
  [227, 272],
  [222, 265],
  [228, 255],
  [225, 244],
  [241, 234],
  [240, 226],
  [226, 200],
  [222, 184],
  [225, 166],
  [214, 124],
  [176, 88],
  [126, 86],
  [84, 116],
  [70, 166],
  [80, 220],
  [99, 262],
  [103, 304],
  [95, 350],
  [64, 388],
  [30, 424],
  [18, 474],
];

const neck = (t: number): Drawing => {
  const pose = (p: Point): Point => {
    const w = smooth(385, 270, p[1]);
    const [x, y] = turn(p, [128, 345], mix(25, -3, t) * w);
    return [x - 20 * (1 - t), y];
  };
  return { lines: [line(NECK.map(pose))], spot: pose([116, 322]) };
};

const LEG: Point[] = [
  [196, 8],
  [203, 70],
  [200, 130],
  [188, 186],
  [190, 214],
  [188, 240],
  [178, 262],
  [177, 310],
  [170, 365],
  [165, 408],
  [180, 432],
  [214, 448],
  [230, 458],
  [224, 470],
  [180, 470],
  [138, 471],
  [121, 460],
  [126, 436],
  [136, 408],
  [131, 372],
  [115, 325],
  [116, 282],
  [130, 244],
  [128, 210],
  [112, 150],
  [99, 80],
  [98, 8],
];

const knee = (t: number): Drawing => {
  const hip: Point = [150, 20];
  const joint: Point = [158, 226];
  const thigh = mix(0, -47, t);
  const pose = (p: Point): Point => {
    const bent = turn(p, joint, mix(0, 74, t) * smooth(196, 262, p[1]));
    const [x, y] = turn(bent, hip, thigh);
    return [x - 62 * t, y + 36 * t];
  };
  return { lines: [line(LEG.map(pose))], spot: pose([166, 226]) };
};

const FOOT: Point[] = [
  [160, 8],
  [163, 90],
  [155, 190],
  [151, 270],
  [160, 312],
  [190, 348],
  [232, 382],
  [262, 394],
  [275, 408],
  [266, 422],
  [236, 425],
  [204, 418],
  [160, 408],
  [124, 420],
  [88, 424],
  [67, 408],
  [70, 374],
  [88, 332],
  [95, 280],
  [84, 210],
  [68, 130],
  [70, 8],
];

const foot = (t: number): Drawing => {
  const pose = (p: Point): Point => {
    const [x, y] = turn(p, [118, 332], mix(44, -4, t) * smooth(262, 356, p[1]));
    return [x + 18 * (1 - t), y + 30 * t];
  };
  return { lines: [line(FOOT.map(pose))], spot: pose([138, 372]) };
};

type Finger = { root: Point; width: number; length: number; rest: number; open: number };
const FINGERS: Finger[] = [
  { root: [92, 268], width: 23, length: 92, rest: -5, open: -24 },
  { root: [122, 250], width: 25, length: 130, rest: -2, open: -9 },
  { root: [153, 244], width: 26, length: 146, rest: 1, open: 3 },
  { root: [184, 254], width: 25, length: 126, rest: 4, open: 15 },
];

const finger = ({ root, width, length, rest, open }: Finger, t: number): Point[] => {
  const [x, y] = root;
  const w = width / 2;
  const l = length * mix(0.72, 1, t);
  const shape: Point[] = [
    [x - w, y - l * 0.16],
    [x - w - 0.5, y - l * 0.5],
    [x - w + 1.5, y - l + w],
    [x, y - l],
    [x + w - 1.5, y - l + w],
    [x + w + 0.5, y - l * 0.5],
    [x + w, y - l * 0.16],
  ];
  return shape.map((p) => turn(p, root, mix(rest, open, t)));
};

const hand = (t: number): Drawing => {
  const thumb = (p: Point) => turn(p, [186, 372], mix(-9, 6, t));
  const THUMB: Point[] = [
    [203, 306],
    [224, 268],
    [240, 236],
    [254, 230],
    [262, 242],
    [254, 276],
    [236, 322],
    [212, 372],
  ];
  const points: Point[] = [
    [106, 474],
    [107, 424],
    [92, 372],
    [80, 312],
    ...FINGERS.flatMap((f, i) => {
      const next = FINGERS[i + 1];
      const own = finger(f, t);
      if (!next) return own;
      const web: Point = [(f.root[0] + next.root[0]) / 2, (f.root[1] + next.root[1]) / 2 - 2];
      return [...own, web];
    }),
    [198, 276],
    ...THUMB.map(thumb),
    [186, 424],
    [188, 474],
  ];
  return { lines: [line(points)], spot: [176, 352] };
};

const FIGURES: Record<FigureName, (t: number) => Drawing> = { back, neck, knee, foot, hand };

export const draw = (name: FigureName, pose: number) => FIGURES[name](pose);
