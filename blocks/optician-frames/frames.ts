/** Everything about the six frames, in millimetres. The drawings are made from the same numbers that are printed. */

type P = readonly [number, number];
/** A closed outline in a box from -1 to 1. Positive x points to the outer side of the lens. */
type Outline = { from: P; curves: readonly (readonly [P, P, P])[] };

const K = 0.5523;

function rounded(points: P[], r: number): Outline {
  const toward = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const n = points.length;
  const curves: [P, P, P][] = [];
  const enter = (i: number) => toward(points[i % n], points[(i + n - 1) % n], r);
  const leave = (i: number) => toward(points[i % n], points[(i + 1) % n], r);
  for (let i = 0; i < n; i++) {
    const c = points[i];
    curves.push([toward(enter(i), c, 0.6), toward(leave(i), c, 0.6), leave(i)]);
    const next = enter(i + 1);
    curves.push([leave(i), next, next]);
  }
  return { from: enter(0), curves };
}

export type Frame = {
  id: string;
  name: string;
  about: string;
  price: number;
  /** Lens width, lens height, bridge, temple length. */
  lens: number;
  height: number;
  bridge: number;
  temple: number;
  /** From the edge of the lens to the outer edge of the hinge. */
  end: number;
  rim: number;
  brow: number;
  bar: number;
  /** Height of the bridge and of the hinge, as a share of half the lens height. */
  bridgeAt: number;
  hingeAt: number;
  pads: boolean;
  double?: boolean;
  outline: Outline;
};

export const FRAMES: Frame[] = [
  {
    id: "tuesday",
    name: "Tuesday",
    about: "Rounded acetate with a flat brow. Goes with most things.",
    price: 128,
    lens: 48,
    height: 42,
    bridge: 22,
    temple: 145,
    end: 9,
    rim: 4,
    brow: 5,
    bar: 5.4,
    bridgeAt: -0.42,
    hingeAt: -0.52,
    pads: false,
    outline: {
      from: [0, -1],
      curves: [
        [
          [0.72, -1],
          [1, -0.88],
          [1, -0.36],
        ],
        [
          [1, 0.42],
          [0.6, 1],
          [0, 1],
        ],
        [
          [-0.58, 1],
          [-1, 0.42],
          [-1, -0.28],
        ],
        [
          [-1, -0.84],
          [-0.7, -1],
          [0, -1],
        ],
      ],
    },
  },
  {
    id: "pebble",
    name: "Pebble",
    about: "A true round in thin steel. Very light on the nose.",
    price: 118,
    lens: 47,
    height: 47,
    bridge: 22,
    temple: 140,
    end: 9,
    rim: 1.7,
    brow: 1.7,
    bar: 2.2,
    bridgeAt: -0.3,
    hingeAt: -0.3,
    pads: true,
    outline: {
      from: [0, -1],
      curves: [
        [
          [K, -1],
          [1, -K],
          [1, 0],
        ],
        [
          [1, K],
          [K, 1],
          [0, 1],
        ],
        [
          [-K, 1],
          [-1, K],
          [-1, 0],
        ],
        [
          [-1, -K],
          [-K, -1],
          [0, -1],
        ],
      ],
    },
  },
  {
    id: "ledger",
    name: "Ledger",
    about: "Low and straight, in solid acetate.",
    price: 96,
    lens: 52,
    height: 33,
    bridge: 18,
    temple: 145,
    end: 8,
    rim: 3.8,
    brow: 4.4,
    bar: 5,
    bridgeAt: -0.35,
    hingeAt: -0.5,
    pads: false,
    outline: {
      from: [0, -1],
      curves: [
        [
          [0.86, -1],
          [1, -0.94],
          [1, -0.5],
        ],
        [
          [1, 0.5],
          [0.94, 1],
          [0.5, 1],
        ],
        [
          [0.2, 1],
          [-0.2, 1],
          [-0.44, 1],
        ],
        [
          [-0.86, 1],
          [-1, 0.6],
          [-1, -0.3],
        ],
        [
          [-1, -0.9],
          [-0.86, -1],
          [0, -1],
        ],
      ],
    },
  },
  {
    id: "gull",
    name: "Gull",
    about: "Lifts at the corners, stops before it is a costume.",
    price: 134,
    lens: 51,
    height: 40,
    bridge: 17,
    temple: 140,
    end: 8,
    rim: 3.4,
    brow: 5.2,
    bar: 4.8,
    bridgeAt: -0.32,
    hingeAt: -0.84,
    pads: false,
    outline: {
      from: [-0.1, -0.8],
      curves: [
        [
          [0.35, -0.86],
          [0.6, -0.95],
          [0.82, -1],
        ],
        [
          [0.96, -1.02],
          [1, -0.94],
          [1, -0.76],
        ],
        [
          [0.98, 0.3],
          [0.6, 1],
          [0, 1],
        ],
        [
          [-0.6, 1],
          [-1, 0.56],
          [-1, -0.06],
        ],
        [
          [-1, -0.6],
          [-0.66, -0.74],
          [-0.1, -0.8],
        ],
      ],
    },
  },
  {
    id: "quarter",
    name: "Quarter",
    about: "Six soft corners in thin steel.",
    price: 142,
    lens: 50,
    height: 44,
    bridge: 20,
    temple: 140,
    end: 6,
    rim: 1.9,
    brow: 1.9,
    bar: 2.2,
    bridgeAt: -0.2,
    hingeAt: -0.12,
    pads: true,
    outline: rounded(
      [
        [-0.52, -1],
        [0.52, -1],
        [1.04, 0],
        [0.52, 1],
        [-0.52, 1],
        [-1.04, 0],
      ],
      0.16,
    ),
  },
  {
    id: "loft",
    name: "Loft",
    about: "The big one, with a second bar over the nose.",
    price: 156,
    lens: 54,
    height: 46,
    bridge: 17,
    temple: 150,
    end: 8.5,
    rim: 2.1,
    brow: 2.4,
    bar: 2.2,
    bridgeAt: -0.28,
    hingeAt: -0.66,
    pads: true,
    double: true,
    outline: {
      from: [-0.2, -1],
      curves: [
        [
          [0.5, -1],
          [1, -1],
          [1, -0.56],
        ],
        [
          [1, 0.2],
          [0.72, 1],
          [0.12, 1],
        ],
        [
          [-0.5, 1],
          [-0.86, 0.36],
          [-0.98, -0.4],
        ],
        [
          [-1.04, -0.86],
          [-0.74, -1],
          [-0.2, -1],
        ],
      ],
    },
  },
];

/** A child's frame for the second-pair section. */
export const SMALL: Frame = {
  ...FRAMES[0],
  id: "small",
  name: "Small Tuesday",
  lens: 43,
  height: 37,
  bridge: 17,
  temple: 125,
  end: 8.5,
};

export const COLOURS = [
  { id: "ultramarine", name: "Ultramarine", fill: "#2a1fe0", dark: "#1a119c" },
  { id: "midnight", name: "Midnight", fill: "#1b1746", dark: "#0c0a28" },
  { id: "rose", name: "Rose", fill: "#ee5c8c", dark: "#b93664" },
  { id: "smoke", name: "Smoke", fill: "#8b8db4", dark: "#62648c" },
] as const;
export type Colour = (typeof COLOURS)[number];

export const LENSES = [
  {
    id: "single",
    name: "One distance",
    text: "The same strength all over. For driving, or for reading, but not both.",
    price: 48,
  },
  {
    id: "desk",
    name: "Desk",
    text: "Screen on top, page below. Made for a room, never for driving.",
    price: 96,
  },
  {
    id: "vari",
    name: "Varifocal",
    text: "Road, screen and page in one lens. The edges are soft and can take a week or two to get used to.",
    price: 164,
  },
] as const;
export type Lens = (typeof LENSES)[number];

export const TEST_PRICE = 32;

/** Whole width of a frame, hinge to hinge. */
export const widthOf = (f: Frame) => 2 * f.lens + f.bridge + 2 * f.end;

const n = (v: number) => Number(v.toFixed(2));

/** One lens outline as a path. Side -1 is on the left of the drawing; grow widens it to the outer rim. */
export function lensPath(f: Frame, side: 1 | -1, grow: boolean, centred = false) {
  const g = grow ? f.rim : 0;
  const cx = centred ? 0 : side * (f.bridge / 2 + f.lens / 2);
  const hw = f.lens / 2 + g;
  const top = f.height / 2 + (grow ? f.brow : 0);
  const low = f.height / 2 + g;
  const at = ([x, y]: P) => `${n(cx + side * x * hw)} ${n(y * (y < 0 ? top : low))}`;
  return `M${at(f.outline.from)}${f.outline.curves
    .map((c) => `C${at(c[0])} ${at(c[1])} ${at(c[2])}`)
    .join("")}Z`;
}

export const hingeY = (f: Frame) => (f.height / 2) * f.hingeAt;

/**
 * A temple seen exactly from the front. Open 0: folded flat behind the lenses. Open 1: pointing back to the ear.
 * Turning it on its hinge only shortens it in this view, so the drawing is the cosine of the angle.
 * Whatever is further back than the ear is behind the head and is left out.
 */
const EAR = 92;
export function templePath(f: Frame, side: 1 | -1, open: number, earX: number) {
  const hx = widthOf(f) / 2 - 1.2;
  const splay = Math.asin(Math.max(-0.05, Math.min(0.2, (earX - hx) / EAR)));
  const turn = Math.max(0, open) * (Math.PI / 2 + splay);
  const c = Math.cos(turn);
  const depth = Math.max(0.0001, Math.sin(turn));
  const seen = Math.min(f.temple, EAR / depth);
  const bend = f.temple - 44;
  const y0 = hingeY(f);
  let d = "";
  for (let i = 0; i <= 12; i++) {
    const s = (seen * i) / 12;
    const past = Math.max(0, s - bend) / 44;
    d += `${i ? "L" : "M"}${n(side * (hx - s * c))} ${n(y0 + 24 * past ** 1.6)}`;
  }
  return d;
}
