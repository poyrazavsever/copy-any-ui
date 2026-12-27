import type { Point } from "./optics";

/** One flat shape of a picture. x and y run from -1 to 1, up is up. */
export type Shape = { ink: string; pts: Point[] };
export type Picture = { id: string; name: string; paper: string; shapes: Shape[] };

export const inks = {
  orange: "#ff6b1a",
  pink: "#ff8fc7",
  rose: "#f0479b",
  white: "#ffffff",
  mint: "#7debc0",
  night: "#22085c",
};

const round = (cx: number, cy: number, rx: number, ry = rx, turn = 0): Point[] =>
  Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2;
    const [x, y] = [Math.cos(a) * rx, Math.sin(a) * ry];
    return [
      cx + x * Math.cos(turn) - y * Math.sin(turn),
      cy + x * Math.sin(turn) + y * Math.cos(turn),
    ];
  });

/** A smooth line through a few points. */
function curve(p: Point[], closed: boolean, parts = 10): Point[] {
  const at = (i: number) =>
    closed ? p[(i + p.length) % p.length] : p[Math.min(p.length - 1, Math.max(0, i))];
  const out: Point[] = [];
  const n = closed ? p.length : p.length - 1;
  for (let i = 0; i < n; i++)
    for (let k = 0; k < parts; k++) {
      const t = k / parts;
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const mix = (j: 0 | 1) =>
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      out.push([mix(0), mix(1)]);
    }
  if (!closed) out.push(p[p.length - 1]);
  return out;
}
const blob = (...p: Point[]) => curve(p, true);

/** A brush stroke that may grow or shrink on its way, with round ends. */
export function stroke(p: Point[], from: number, to = from, smooth = true): Point[] {
  const line = smooth && p.length > 2 ? curve(p, false) : p;
  const left: Point[] = [];
  const right: Point[] = [];
  const end = (c: Point, a: number, r: number): Point[] =>
    Array.from({ length: 9 }, (_, i) => {
      const w = a - Math.PI / 2 + (i / 8) * Math.PI;
      return [c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r];
    });
  let first = 0;
  let last = 0;
  line.forEach((q, i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const way = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (!i) first = way;
    last = way;
    const r = (from + ((to - from) * i) / Math.max(1, line.length - 1)) / 2;
    left.push([q[0] - Math.sin(way) * r, q[1] + Math.cos(way) * r]);
    right.push([q[0] + Math.sin(way) * r, q[1] - Math.cos(way) * r]);
  });
  return [
    ...right,
    ...end(line[line.length - 1], last, to / 2),
    ...left.reverse(),
    ...end(line[0], first + Math.PI, from / 2),
  ];
}
const flip = (pts: Point[]): Point[] => pts.map(([x, y]) => [-x, y]);
const both = (ink: string, pts: Point[]): Shape[] => [
  { ink, pts },
  { ink, pts: flip(pts) },
];

const fox: Shape[] = [
  ...both(
    inks.orange,
    blob([0.2, 0.42], [0.5, 0.72], [0.8, 0.96], [0.88, 0.62], [0.82, 0.1], [0.5, 0.1]),
  ),
  ...both(inks.pink, blob([0.44, 0.5], [0.6, 0.66], [0.74, 0.76], [0.76, 0.5], [0.7, 0.28])),
  {
    ink: inks.orange,
    pts: blob(
      [0, 0.52],
      [0.42, 0.46],
      [0.8, 0.12],
      [0.86, -0.2],
      [0.5, -0.5],
      [0.2, -0.86],
      [0, -0.96],
      [-0.2, -0.86],
      [-0.5, -0.5],
      [-0.86, -0.2],
      [-0.8, 0.12],
      [-0.42, 0.46],
    ),
  },
  ...both(
    inks.white,
    blob(
      [0.86, -0.2],
      [0.5, -0.5],
      [0.2, -0.86],
      [0.02, -0.96],
      [0.03, -0.55],
      [0.2, -0.2],
      [0.5, -0.06],
    ),
  ),
  ...both(inks.night, round(0.36, 0.1, 0.095, 0.13)),
  ...both(inks.white, round(0.39, 0.16, 0.032, 0.042)),
  ...both(inks.pink, round(0.55, -0.24, 0.12, 0.08)),
  {
    ink: inks.night,
    pts: blob([0, -0.98], [0.15, -0.84], [0.14, -0.7], [0, -0.66], [-0.14, -0.7], [-0.15, -0.84]),
  },
];

const flamingo: Shape[] = [
  { ink: inks.mint, pts: round(0.08, -0.92, 0.62, 0.14) },
  {
    ink: inks.night,
    pts: stroke(
      [
        [0.12, -0.2],
        [0.14, -0.58],
        [0.1, -0.95],
      ],
      0.06,
      0.06,
      false,
    ),
  },
  {
    ink: inks.night,
    pts: stroke(
      [
        [0.1, -0.95],
        [-0.12, -0.95],
      ],
      0.06,
    ),
  },
  {
    ink: inks.night,
    pts: stroke(
      [
        [0.34, -0.2],
        [0.52, -0.5],
        [0.16, -0.62],
      ],
      0.06,
      0.06,
      false,
    ),
  },
  {
    ink: inks.pink,
    pts: blob(
      [-0.32, -0.08],
      [-0.05, 0.12],
      [0.35, 0.12],
      [0.9, 0.2],
      [0.72, -0.1],
      [0.4, -0.36],
      [-0.02, -0.38],
    ),
  },
  {
    ink: inks.pink,
    pts: stroke(
      [
        [-0.2, -0.12],
        [-0.42, 0.12],
        [-0.16, 0.36],
        [0.08, 0.56],
        [0.02, 0.8],
        [-0.2, 0.82],
      ],
      0.2,
      0.17,
    ),
  },
  { ink: inks.pink, pts: round(-0.2, 0.8, 0.18, 0.15) },
  {
    ink: inks.white,
    pts: blob([-0.32, 0.88], [-0.5, 0.78], [-0.52, 0.6], [-0.4, 0.62], [-0.28, 0.7]),
  },
  { ink: inks.night, pts: blob([-0.52, 0.68], [-0.56, 0.5], [-0.46, 0.4], [-0.4, 0.58]) },
  { ink: inks.night, pts: round(-0.2, 0.84, 0.04) },
  {
    ink: inks.rose,
    pts: blob([0, -0.02], [0.4, 0.04], [0.82, 0.14], [0.6, -0.12], [0.3, -0.26], [0.04, -0.2]),
  },
];

const arms: [Point[], string][] = [
  [
    [
      [0.5, -0.1],
      [0.85, -0.2],
      [0.8, 0.1],
      [0.92, 0.26],
    ],
    inks.orange,
  ],
  [
    [
      [0.42, -0.2],
      [0.75, -0.5],
      [0.95, -0.36],
    ],
    inks.orange,
  ],
  [
    [
      [0.3, -0.24],
      [0.46, -0.6],
      [0.74, -0.66],
      [0.8, -0.86],
    ],
    inks.orange,
  ],
  [
    [
      [0.14, -0.26],
      [0.17, -0.6],
      [0.26, -0.8],
      [0.18, -0.97],
    ],
    inks.orange,
  ],
];
const octopus: Shape[] = [
  ...arms.flatMap(([line, ink]) => both(ink, stroke(line, 0.22, 0.09))),
  {
    ink: inks.orange,
    pts: blob(
      [0, 0.95],
      [0.46, 0.82],
      [0.62, 0.42],
      [0.46, 0.06],
      [0.5, -0.24],
      [0, -0.36],
      [-0.5, -0.24],
      [-0.46, 0.06],
      [-0.62, 0.42],
      [-0.46, 0.82],
    ),
  },
  ...both(inks.white, round(0.24, 0.12, 0.17, 0.2)),
  ...both(inks.night, round(0.2, 0.09, 0.085, 0.11)),
  {
    ink: inks.night,
    pts: stroke(
      [
        [-0.12, -0.17],
        [0, -0.22],
        [0.12, -0.17],
      ],
      0.045,
    ),
  },
  { ink: inks.mint, pts: round(-0.26, 0.66, 0.1, 0.08) },
  { ink: inks.mint, pts: round(0.04, 0.76, 0.06, 0.05) },
  { ink: inks.mint, pts: round(0.3, 0.6, 0.075, 0.065) },
];

/** Boo: a B, and an O for each eye. */
const boo: Shape[] = [
  {
    ink: inks.orange,
    pts: [
      [-0.95, -0.22],
      [-0.95, 0.78],
      [-0.66, 0.78],
      [-0.66, -0.22],
    ],
  },
  { ink: inks.orange, pts: round(-0.67, 0.53, 0.25, 0.25) },
  { ink: inks.orange, pts: round(-0.65, 0.06, 0.29, 0.28) },
  {
    ink: inks.white,
    pts: blob([-0.76, 0.62], [-0.62, 0.63], [-0.53, 0.52], [-0.62, 0.41], [-0.76, 0.42]),
  },
  {
    ink: inks.white,
    pts: blob([-0.76, 0.18], [-0.6, 0.18], [-0.49, 0.05], [-0.6, -0.07], [-0.76, -0.07]),
  },
  { ink: inks.rose, pts: round(0.02, 0.28, 0.32, 0.5) },
  { ink: inks.white, pts: round(0.02, 0.28, 0.19, 0.33) },
  { ink: inks.night, pts: round(0.09, 0.2, 0.1, 0.16) },
  { ink: inks.mint, pts: round(0.67, 0.28, 0.3, 0.5) },
  { ink: inks.white, pts: round(0.67, 0.28, 0.175, 0.33) },
  { ink: inks.night, pts: round(0.73, 0.2, 0.095, 0.16) },
  {
    ink: inks.pink,
    pts: stroke(
      [
        [-0.72, -0.5],
        [-0.3, -0.78],
        [0.3, -0.78],
        [0.76, -0.5],
      ],
      0.17,
    ),
  },
];

/** We did the eyes. */
const yours: Shape[] = [
  ...both(inks.night, round(0.34, 0.32, 0.15, 0.19)),
  ...both(inks.white, round(0.39, 0.4, 0.05, 0.06)),
];

export const pictures: Picture[] = [
  { id: "fox", name: "Fox", paper: inks.mint, shapes: fox },
  { id: "flamingo", name: "Flamingo", paper: inks.orange, shapes: flamingo },
  { id: "octopus", name: "Octopus", paper: inks.pink, shapes: octopus },
  { id: "boo", name: "Boo", paper: inks.white, shapes: boo },
  { id: "yours", name: "Yours", paper: inks.white, shapes: yours },
];

export const pathOf = (pts: Point[], up = -100) =>
  `${pts.map(([x, y], i) => `${i ? "L" : "M"}${(x * 100).toFixed(1)} ${(y * up).toFixed(1)}`).join("")}Z`;
