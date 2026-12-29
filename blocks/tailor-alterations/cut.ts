/*
 * The four garments as plain geometry. Every shape is a pure function of how many
 * centimetres are taken off, so the drawing, the seam and the offcut always agree.
 */
export type GarmentId = "trousers" | "dress" | "jacket" | "shirt";
export type Point = [number, number];

export type Cut = {
  /** Outline of the cloth that stays. */
  body: string;
  /** Pieces drawn separately from the body, such as sleeves. */
  sleeves: string[];
  /** Cloth that comes off, one piece for each seam. */
  extras: string[];
  /** Where the needle runs. */
  seams: Point[][];
  /** Where the pin sits. */
  pin: Point;
};

export type Garment = {
  id: GarmentId;
  name: string;
  /** The end of the headline. */
  change: string;
  what: string;
  axis: "x" | "y";
  /** Drawing units for one centimetre. */
  unit: number;
  start: number;
  max: number;
  steps: { upTo: number; price: number; days: number; note: string }[];
  limit: string;
  instead: { price: number; days: number; name: string };
};

export const GARMENTS: Garment[] = [
  {
    id: "trousers",
    name: "Trousers",
    change: "shorter",
    what: "Trouser length",
    axis: "y",
    unit: 10,
    start: 2,
    max: 10,
    steps: [
      {
        upTo: 6,
        price: 14,
        days: 2,
        note: "Both legs, with a plain hem you cannot see from outside.",
      },
      {
        upTo: 10,
        price: 18,
        days: 3,
        note: "Both legs, and we trim the taper so the hem is not too wide.",
      },
    ],
    limit: "Past 10 cm the knee sits too low and the leg looks wrong. We narrow the legs as well.",
    instead: { name: "Trousers shortened and narrowed", price: 42, days: 5 },
  },
  {
    id: "dress",
    name: "Dress",
    change: "narrower",
    what: "Dress waist, each side",
    axis: "x",
    unit: 14,
    start: 2,
    max: 3,
    steps: [
      {
        upTo: 1.5,
        price: 24,
        days: 4,
        note: "Off each side seam, running out to nothing at the hip.",
      },
      {
        upTo: 3,
        price: 32,
        days: 5,
        note: "Off each side seam, and the darts move so the front stays flat.",
      },
    ],
    limit:
      "Past 3 cm a side the darts and the zip pull out of line. We open the waist seam instead.",
    instead: { name: "Dress waist recut", price: 58, days: 8 },
  },
  {
    id: "jacket",
    name: "Jacket",
    change: "shorter",
    what: "Jacket sleeve length",
    axis: "y",
    unit: 12,
    start: 2,
    max: 4,
    steps: [
      {
        upTo: 2.5,
        price: 26,
        days: 4,
        note: "Both sleeves, from the cuff. The buttons stay where they are.",
      },
      {
        upTo: 4,
        price: 32,
        days: 5,
        note: "Both sleeves, from the cuff, with the buttons moved up.",
      },
    ],
    limit: "Past 4 cm the cuff buttons run out of sleeve. We take it from the shoulder instead.",
    instead: { name: "Jacket sleeves, from the shoulder", price: 46, days: 7 },
  },
  {
    id: "shirt",
    name: "Shirt",
    change: "narrower",
    what: "Shirt sides, each side",
    axis: "x",
    unit: 13,
    start: 3,
    max: 4,
    steps: [
      {
        upTo: 2.5,
        price: 16,
        days: 2,
        note: "Off each side seam, from the underarm to the tail.",
      },
      {
        upTo: 4,
        price: 20,
        days: 3,
        note: "Off each side seam, and the tail is rolled again to match.",
      },
    ],
    limit: "Past 4 cm a side the pocket runs into the seam. We put two darts in the back instead.",
    instead: { name: "Shirt taken in with back darts", price: 28, days: 4 },
  },
];

export function quote(g: Garment, cm: number) {
  return g.steps.find((step) => cm <= step.upTo) ?? null;
}

const WORDS = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
];

export function headline(g: Garment, cm: number): [string, string, string] {
  if (cm === 0) return ["Pull", "the red", "pin"];
  const whole = Math.floor(cm);
  const half = cm % 1 > 0;
  const count = half ? (whole ? `${WORDS[whole]} and a half` : "Half a") : WORDS[whole];
  return [count, cm <= 1 ? "centimetre" : "centimetres", cm > g.max ? "is too much" : g.change];
}

const r = (n: number) => Math.round(n * 10) / 10;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const flip = ([x, y]: Point): Point => [r(640 - x), y];
const line = (pts: Point[]) => pts.map(([x, y]) => `${r(x)} ${r(y)}`).join("L");
const shape = (pts: Point[]) => `M${line(pts)}Z`;

function bezier(a: Point, b: Point, c: Point, d: Point, n = 14): Point[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    const at = (k: 0 | 1) =>
      r(u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
    return [at(0), at(1)] as Point;
  });
}

function trousers(cm: number): Cut {
  const y = 812 - cm * 10;
  const outer = (v: number) => r(lerp(518, 506, (v - 290) / 522));
  const inner = (v: number) => r(lerp(324, 368, (v - 272) / 540));
  const leg: Point[] = [
    [inner(y), y],
    [outer(y), y],
    [outer(812), 812],
    [inner(812), 812],
  ];
  const seam: Point[] = [
    [inner(y - 13), y - 13],
    [outer(y - 13), y - 13],
  ];
  return {
    body: `M172 40H468L472 76C490 140 514 200 518 290L${outer(y)} ${y}H${inner(y)}L324 272Q320 264 316 272L${r(640 - inner(y))} ${y}H${r(640 - outer(y))}L122 290C126 200 150 140 168 76Z`,
    sleeves: [],
    extras: [shape(leg.map(flip)), shape(leg)],
    seams: [seam.map(flip).reverse(), seam],
    pin: [r((inner(y) + outer(y)) / 2), y],
  };
}

/** Both side seams move in together. The right one is described, the left one mirrored. */
function sides(d: number, side: (d: number) => Point[]) {
  const now = side(d);
  const piece = [...now, ...side(0).reverse()];
  const seam = now.map(([x, y]) => [r(x - 10), y] as Point);
  return { now, extras: [shape(piece), shape(piece.map(flip))], seams: [seam, seam.map(flip)] };
}

function dress(cm: number): Cut {
  const { now, extras, seams } = sides(cm * 14, (d) => [
    ...bezier([474, 214], [470, 270], [460 - d, 320], [460 - d, 380]),
    ...bezier([460 - d, 380], [460 - d, 430], [490, 480], [504, 540]).slice(1),
  ]);
  const back = [...now].reverse().map(flip);
  return {
    body: `M376 44L424 52C416 120 428 176 474 214L${line(now)}L556 792Q320 832 84 792L${line(back)}L166 214C212 176 224 120 216 52L264 44C268 112 292 142 320 142S372 112 376 44Z`,
    sleeves: [],
    extras,
    seams,
    pin: [r(460 - cm * 14), 380],
  };
}

function jacket(cm: number): Cut {
  const up = cm * 12;
  const outer = (v: number): Point => [r(lerp(560, 584, (v - 330) / 320)), r(v)];
  const inner = (v: number): Point => [r(lerp(464, 494, (v - 240) / 420)), r(v)];
  const a = inner(660 - up);
  const b = outer(650 - up);
  const right = `M452 84C520 100 548 190 560 330L${line([b, a])}L464 240C456 190 450 130 452 84Z`;
  const left = `M188 84C120 100 92 190 80 330L${line([flip(b), flip(a)])}L176 240C184 190 190 130 188 84Z`;
  const piece: Point[] = [a, b, outer(650), inner(660)];
  const seam = [inner(646 - up), outer(636 - up)];
  return {
    body: "M372 56L452 84C462 130 466 190 466 240C452 370 456 480 480 738Q400 756 330 752L320 700L310 752Q240 756 160 738C184 480 188 370 174 240C174 190 178 130 188 84L268 56Z",
    sleeves: [left, right],
    extras: [shape(piece.map(flip)), shape(piece)],
    seams: [seam.map(flip).reverse(), seam],
    pin: [r((a[0] + b[0]) / 2), r((a[1] + b[1]) / 2)],
  };
}

function shirt(cm: number): Cut {
  const { now, extras, seams } = sides(cm * 13, (d) => [
    ...bezier([494, 262], [498 - d, 320], [500 - d, 370], [500 - d, 440]),
    [500 - d, 690],
  ]);
  const x = r(500 - cm * 13);
  const back = [...now].reverse().map(flip);
  return {
    body: `M384 76L516 120L494 262L${line(now)}C${r(x - 20)} 748 ${r(x - 70)} 766 ${r(x - 130)} 768H${r(770 - x)}C${r(710 - x)} 766 ${r(660 - x)} 748 ${r(640 - x)} 690L${line(back)}L124 120L256 76Z`,
    sleeves: [
      "M124 120C100 134 88 152 78 176L22 306L116 350L146 262Z",
      "M516 120C540 134 552 152 562 176L618 306L524 350L494 262Z",
    ],
    extras,
    seams,
    pin: [x, 440],
  };
}

const CUTS = { trousers, dress, jacket, shirt };

export function cutOf(id: GarmentId, cm: number): Cut {
  return CUTS[id](cm);
}

/** The part of a seam that is sewn at t, with the point and direction of the needle. */
export function sewn(points: Point[], t: number) {
  const lengths = points
    .slice(1)
    .map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let left = lengths.reduce((sum, n) => sum + n, 0) * Math.min(1, Math.max(0, t));
  const done: Point[] = [points[0]];
  let angle = 0;
  for (let i = 0; i < lengths.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    const share = lengths[i] ? Math.min(1, left / lengths[i]) : 1;
    done.push([r(lerp(a[0], b[0], share)), r(lerp(a[1], b[1], share))]);
    left -= lengths[i];
    if (left <= 0) break;
  }
  return { d: `M${line(done)}`, at: done[done.length - 1], angle: r(angle) };
}
