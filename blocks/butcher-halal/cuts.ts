import type { DishId } from "./data";

/**
 * Every cut is one outline in centimetres, divided by straight knife lines.
 * The pieces are worked out from those lines, so the parts always fit back together.
 */
type Point = [number, number];
type Ink = "fat" | "bone" | "marrow" | "light" | "deep";
type Mark = { points: Point[]; ink: Ink };
type Knife = { at: number; tilt: number };

type Recipe = {
  outline: Point[];
  xs: number[];
  ys: number[];
  gap: number;
  /** Width of the fat along the outside. */
  rim: number;
  depth: number;
  tone: "lamb" | "beef" | "mince" | "chicken";
  marks: Mark[];
  /** Pieces shown at life size: column and row. */
  sample: [number, number][];
};

export type Piece = {
  key: string;
  col: number;
  row: number;
  dx: number;
  dy: number;
  far: number;
  body: string;
  meat: string;
  marks: { key: string; d: string; ink: Ink }[];
  box: [number, number, number, number];
};

export type Cut = {
  tone: Recipe["tone"];
  depth: number;
  gap: number;
  pieces: Piece[];
  sample: Piece[];
  down: { key: string; x1: number; y1: number; x2: number; y2: number; shift: number }[];
  across: { key: string; x1: number; y1: number; x2: number; y2: number; shift: number }[];
  view: [number, number, number, number];
};

const round = (value: number) => Math.round(value * 100) / 100;

function smooth(points: Point[], steps = 7): Point[] {
  const out: Point[] = [];
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n]);
    for (let j = 0; j < steps; j++) {
      const t = j / steps;
      const at = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      out.push([at(0), at(1)]);
    }
  }
  return out;
}

/** Keeps the part of a shape where a*x + b*y <= c. */
function slice(shape: Point[], a: number, b: number, c: number): Point[] {
  const out: Point[] = [];
  shape.forEach((p, i) => {
    const q = shape[(i + 1) % shape.length];
    const dp = a * p[0] + b * p[1] - c;
    const dq = a * q[0] + b * q[1] - c;
    if (dp <= 0) out.push(p);
    if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) {
      const t = dp / (dp - dq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  });
  return out;
}

function area(shape: Point[]) {
  return (
    shape.reduce((sum, p, i) => {
      const q = shape[(i + 1) % shape.length];
      return sum + p[0] * q[1] - q[0] * p[1];
    }, 0) / 2
  );
}

function inset(shape: Point[], by: number): Point[] {
  const turn = area(shape) > 0 ? 1 : -1;
  const n = shape.length;
  return shape.map((p, i) => {
    const a = shape[(i - 1 + n) % n];
    const b = shape[(i + 1) % n];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = Math.hypot(dx, dy) || 1;
    return [p[0] - (dy / length) * by * turn, p[1] + (dx / length) * by * turn];
  });
}

const draw = (shape: Point[]) =>
  shape.length < 3 ? "" : `M${shape.map((p) => `${round(p[0])} ${round(p[1])}`).join("L")}Z`;

/** A seam of fat: a curved line that is thick in the middle and thin at both ends. */
function seam(from: Point, to: Point, bend: number, thick: number, ink: Ink = "fat"): Mark {
  const [nx, ny] = [-(to[1] - from[1]), to[0] - from[0]];
  const length = Math.hypot(nx, ny);
  const side = (sign: number) =>
    Array.from({ length: 11 }, (_, i): Point => {
      const t = i / 10;
      const lift = Math.sin(Math.PI * t) * (bend + (sign * thick) / 2);
      return [
        from[0] + (to[0] - from[0]) * t + (nx / length) * lift,
        from[1] + (to[1] - from[1]) * t + (ny / length) * lift,
      ];
    });
  return { points: [...side(1), ...side(-1).reverse()], ink };
}

function oval(x: number, y: number, rx: number, ry: number, ink: Ink, turn = 0): Mark {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const steps = rx > 0.32 ? 40 : 12;
  return {
    points: Array.from({ length: steps }, (_, i): Point => {
      const a = (i / steps) * Math.PI * 2;
      const [px, py] = [Math.cos(a) * rx, Math.sin(a) * ry];
      return [x + px * c - py * s, y + px * s + py * c];
    }),
    ink,
  };
}

const bone = (x: number, y: number, rx: number, ry: number, turn = 0) => [
  oval(x, y, rx, ry, "bone", turn),
  oval(x, y, rx * 0.48, ry * 0.48, "marrow", turn),
];

/** A steady scatter: the same every time, so server and browser agree. */
const scatter = (n: number, w: number, h: number) =>
  Array.from({ length: n }, (_, i): [number, number, number] => [
    (((i * 0.7549 + 0.13) % 1) - 0.5) * w,
    (((i * 0.5698 + 0.37) % 1) - 0.5) * h,
    (i * 1.7) % 3.1,
  ]);

const mirror = (half: Point[]): Point[] => [
  ...half,
  ...half
    .filter(([x]) => x > 0)
    .map(([x, y]): Point => [-x, y])
    .reverse(),
];

const RIBS = [-8.75, -6.25, -3.75, -1.25, 1.25, 3.75, 6.25, 8.75];
const RINGS = [-10.5, -7.5, -4.5, -1.5, 1.5, 4.5, 7.5, 10.5];

const RECIPES: Record<DishId, Recipe> = {
  biryani: {
    outline: [
      [-9.4, -5.4],
      [-6, -7.5],
      [0, -7.2],
      [6, -7.7],
      [9.5, -5.2],
      [9.7, 0],
      [9.2, 5.4],
      [5.6, 7.7],
      [0, 7.3],
      [-6, 7.6],
      [-9.6, 5],
      [-9.2, 0],
    ],
    xs: [-6, -2, 2, 6],
    ys: [-4, 0, 4],
    gap: 0.85,
    rim: 0.62,
    depth: 0.5,
    tone: "lamb",
    marks: [
      seam([-9, -3.2], [9, -1.4], -1.5, 0.5),
      seam([-8.4, 5.4], [4, 1.2], 1.3, 0.42),
      seam([1, 6.8], [8.8, 2.4], -0.9, 0.4),
      seam([-3.4, -6.8], [-7.6, -1], 0.7, 0.32),
      seam([4.4, -7], [7.6, -3], 0.8, 0.3),
      ...bone(0.1, -2.1, 1.05, 0.8, 0.2),
      ...bone(4.1, -1.7, 1, 0.75, -0.3),
      ...bone(-4, 1.7, 1.05, 0.75, 0.4),
      ...bone(-0.1, 4.9, 0.85, 0.7),
      ...bone(4.2, 5.4, 0.9, 0.7, 0.3),
      ...bone(-7.4, -4.9, 0.8, 0.62, 0.5),
    ],
    sample: [[2, 1]],
  },
  tagine: {
    outline: [
      [-9.6, -4],
      [-7, -7],
      [-1, -7.2],
      [5, -6.8],
      [9.4, -4.8],
      [9.8, 1],
      [8, 6],
      [3, 7.2],
      [-4, 6.9],
      [-9, 5.4],
      [-9.9, 0.6],
    ],
    xs: [-5, 0, 5],
    ys: [-2.4, 2.5],
    gap: 1,
    rim: 0.34,
    depth: 0.6,
    tone: "beef",
    marks: [
      seam([-9.4, -1], [9.4, -2.6], 1.7, 0.36),
      seam([-8.6, 4.6], [9, 3], -1.1, 0.34),
      seam([-6.4, -6.4], [-2.4, -0.6], 0.8, 0.28),
      seam([2.6, -6.4], [6, -1.2], -0.8, 0.28),
      seam([-1, 1], [2.4, 6.6], 0.6, 0.26),
      seam([5.8, 1], [8, 5], -0.4, 0.22),
      seam([-7.6, 1.2], [-4.6, 5.8], -0.5, 0.24),
    ],
    sample: [[1, 1]],
  },
  kofta: {
    outline: [
      [-8.9, -3.4],
      [-7.6, -4.2],
      [0, -4.3],
      [7.6, -4.2],
      [8.9, -3.4],
      [9, 0],
      [8.9, 3.4],
      [7.6, 4.2],
      [0, 4.3],
      [-7.6, 4.2],
      [-8.9, 3.4],
      [-9, 0],
    ],
    xs: [-6, -3, 0, 3, 6],
    ys: [],
    gap: 0.95,
    rim: 0.01,
    depth: 0.6,
    tone: "mince",
    marks: scatter(92, 17.2, 7.8).map(([x, y, turn], i) =>
      oval(x, y, 0.2 + (i % 3) * 0.05, 0.12, i % 4 === 0 ? "deep" : i % 2 ? "fat" : "light", turn),
    ),
    sample: [[2, 0]],
  },
  karahi: {
    outline: mirror([
      [0, -7.6],
      [2.4, -7.5],
      [5, -6.6],
      [7.9, -6.9],
      [9.3, -5.2],
      [8.6, -3.2],
      [6.4, -2.4],
      [5.7, -0.6],
      [6.8, 1.2],
      [8.1, 3.4],
      [7.9, 6],
      [6.9, 8.4],
      [6.4, 10],
      [4.9, 10],
      [4.6, 8],
      [3.6, 5.6],
      [1.6, 5],
      [0, 5.3],
    ]),
    xs: [-4, 0, 4],
    ys: [-3, 1, 5.2],
    gap: 0.9,
    rim: 0.3,
    depth: 0.5,
    tone: "chicken",
    marks: [
      seam([0.9, -6.6], [1.3, 3.6], -1.5, 1.5, "light"),
      seam([-0.9, -6.6], [-1.3, 3.6], 1.5, 1.5, "light"),
      seam([5.6, 2], [6.4, 7.6], -0.7, 0.8, "light"),
      seam([-5.6, 2], [-6.4, 7.6], 0.7, 0.8, "light"),
      seam([0, -7], [0, 4.8], 0.01, 0.34, "deep"),
      oval(5.7, 9.5, 0.62, 0.42, "bone"),
      oval(-5.7, 9.5, 0.62, 0.42, "bone"),
      seam([5.4, -5.4], [8.4, -4.8], 0.3, 0.6, "light"),
      seam([-5.4, -5.4], [-8.4, -4.8], -0.3, 0.6, "light"),
    ],
    sample: [[2, 1]],
  },
  roast: {
    outline: [
      [-17, 0.4],
      [-15.8, -4.6],
      [-11, -7.2],
      [-4, -7.4],
      [3, -5.8],
      [8, -3.5],
      [12, -2.5],
      [15.6, -2.3],
      [17.9, -1.7],
      [18.2, 0.2],
      [17.6, 1.9],
      [15, 1.9],
      [11.6, 2.4],
      [7, 4.2],
      [1, 6.4],
      [-6, 7.3],
      [-13, 6],
    ],
    xs: [-10, 12],
    ys: [],
    gap: 1.7,
    rim: 0.6,
    depth: 0.7,
    tone: "lamb",
    marks: [
      seam([-9.4, -5.6], [9, -1.8], -1.1, 1.9),
      seam([-8, 4.8], [7, 1.8], 1, 1.3),
      seam([-9, 0.4], [4, 0.2], 0.5, 0.5),
      seam([-15.4, 1.8], [-10.4, 4.6], 0.4, 0.9),
      seam([-14.6, -3], [-10.4, -4.8], -0.2, 0.6),
      seam([12.4, 0.8], [15.6, 0.5], 0.2, 0.5),
      oval(17, 0, 0.95, 1.65, "bone"),
      oval(17.1, 0, 0.45, 0.85, "marrow"),
    ],
    sample: [[2, 0]],
  },
  soup: {
    outline: [
      [-11.8, -2.6],
      [-10, -3.9],
      [-3, -4.2],
      [4, -3.8],
      [10, -3.4],
      [11.8, -2.2],
      [12, 0],
      [11.7, 2.4],
      [10, 3.5],
      [3, 3.9],
      [-4, 4.2],
      [-10, 3.9],
      [-11.9, 2.6],
      [-12.1, 0],
    ],
    xs: [-9, -6, -3, 0, 3, 6, 9],
    ys: [],
    gap: 0.9,
    rim: 0.55,
    depth: 0.6,
    tone: "lamb",
    marks: [
      seam([-11.4, -1.9], [11.4, -1.7], -0.4, 0.34),
      seam([-11.4, 2], [11.4, 1.8], 0.5, 0.34),
      ...RINGS.flatMap((x, i) => bone(x, i % 2 ? 0.1 : -0.1, 0.92, 1.05)),
    ],
    sample: [[3, 0]],
  },
  chops: {
    outline: [
      [-9.9, 0.4],
      [-9, -0.6],
      [-4, -0.9],
      [2, -0.8],
      [9, -0.6],
      [9.9, 0.4],
      [10, 2.4],
      [9.6, 4],
      [8, 4.7],
      [1, 5],
      [-7, 4.8],
      [-9.6, 4],
      [-10, 2.4],
    ],
    xs: [-7.5, -5, -2.5, 0, 2.5, 5, 7.5],
    ys: [],
    gap: 0.9,
    rim: 0.55,
    depth: 0.6,
    tone: "lamb",
    marks: [seam([-9.6, 1], [9.6, 1], 0.3, 0.4), seam([-9.4, 3.6], [9.4, 3.5], 0.3, 0.16)],
    sample: [[3, 0]],
  },
  pie: {
    outline: [
      [-5.9, -2.8],
      [-4.6, -3.8],
      [0, -3.9],
      [4.6, -3.8],
      [5.9, -2.6],
      [5.9, 1],
      [5.4, 3.4],
      [3, 3.9],
      [-2, 3.8],
      [-5.2, 3.6],
      [-5.9, 1.6],
    ],
    xs: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5],
    ys: [-3, -2, -1, 0, 1, 2, 3],
    gap: 0.3,
    rim: 0.2,
    depth: 0.16,
    tone: "beef",
    marks: [
      seam([-5.6, -1.2], [5.6, -1.8], 0.9, 0.24),
      seam([-5.4, 2.4], [5.4, 1.4], -0.7, 0.24),
      seam([-3, -3.4], [-0.6, 0], 0.4, 0.18),
      seam([1.6, -0.6], [3.4, 3.4], 0.4, 0.18),
    ],
    sample: [
      [5, 3],
      [6, 3],
    ],
  },
};

function build(id: DishId): Cut {
  const { outline, xs, ys, gap, rim, depth, tone, marks, sample } = RECIPES[id];
  const skin = smooth(outline);
  const inner = inset(skin, rim);
  const fine = xs.length > 9 ? 0.02 : ys.length ? 0.035 : 0.025;
  const downs: Knife[] = xs.map((at, i) => ({ at, tilt: [1, -0.7, 0.4, -1][i % 4] * fine }));
  const acrosses: Knife[] = ys.map((at, i) => ({ at, tilt: [-0.8, 0.6, 1][i % 3] * fine }));
  const cols = xs.length + 1;
  const rows = ys.length + 1;

  const cell = (shape: Point[], col: number, row: number) => {
    let part = shape;
    const [left, right] = [downs[col - 1], downs[col]];
    const [top, bottom] = [acrosses[row - 1], acrosses[row]];
    if (left) part = slice(part, -1, left.tilt, -left.at);
    if (right) part = slice(part, 1, -right.tilt, right.at);
    if (top) part = slice(part, top.tilt, -1, -top.at);
    if (bottom) part = slice(part, -bottom.tilt, 1, bottom.at);
    return part;
  };

  const pieces: Piece[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const body = cell(skin, col, row);
      if (body.length < 3 || Math.abs(area(body)) < 0.05) continue;
      const parts = marks
        .map((mark, i) => ({ key: `m${i}`, points: cell(mark.points, col, row), ink: mark.ink }))
        .filter((mark) => mark.points.length > 2 && Math.abs(area(mark.points)) > 0.004);
      const px = body.map((p) => p[0]);
      const py = body.map((p) => p[1]);
      let box: Piece["box"] = [
        Math.min(...px),
        Math.min(...py),
        Math.max(...px),
        Math.max(...py) + depth,
      ];
      if (id === "chops") {
        /* The rib stands out above the meat. */
        const x = RIBS[col];
        parts.push({
          key: "rib",
          points: smooth(
            [
              [x - 0.42, -4],
              [x, -4.35],
              [x + 0.42, -4],
              [x + 0.38, 0],
              [x + 0.4, 2.2],
              [x, 2.7],
              [x - 0.4, 2.2],
              [x - 0.38, 0],
            ],
            4,
          ),
          ink: "bone",
        });
        box = [box[0], -4.4, box[2], box[3]];
      }
      const dx = (col - (cols - 1) / 2) * gap;
      const dy = (row - (rows - 1) / 2) * gap;
      pieces.push({
        key: `${col}-${row}`,
        col,
        row,
        dx: round(dx),
        dy: round(dy),
        far: round(Math.hypot(dx, dy) / Math.hypot(((cols - 1) / 2) * gap, ((rows - 1) / 2) * gap)),
        body: draw(body),
        meat: draw(cell(inner, col, row)),
        marks: parts.map((part) => ({ key: part.key, d: draw(part.points), ink: part.ink })),
        box,
      });
    }
  }

  const left = Math.min(...pieces.map((p) => p.box[0] + p.dx));
  const top = Math.min(...pieces.map((p) => p.box[1] + p.dy));
  const right = Math.max(...pieces.map((p) => p.box[2] + p.dx));
  const bottom = Math.max(...pieces.map((p) => p.box[3] + p.dy));
  const tail = (right - left) * 0.03;
  const line = (knife: Knife, i: number, count: number, from: number, to: number) => ({
    from: from - tail,
    to: to + tail,
    a: round(knife.at + knife.tilt * (from - tail)),
    b: round(knife.at + knife.tilt * (to + tail)),
    shift: round((i + 0.5 - (count - 1) / 2) * gap),
  });

  return {
    tone,
    depth,
    gap,
    pieces,
    sample: sample.map(([col, row]) => pieces.find((p) => p.col === col && p.row === row) as Piece),
    down: downs.map((knife, i) => {
      const l = line(knife, i, cols, top, bottom);
      return { key: `d${i}`, x1: l.a, y1: round(l.from), x2: l.b, y2: round(l.to), shift: l.shift };
    }),
    across: acrosses.map((knife, i) => {
      const l = line(knife, i, rows, left, right);
      return { key: `a${i}`, x1: round(l.from), y1: l.a, x2: round(l.to), y2: l.b, shift: l.shift };
    }),
    view: [
      round(left - tail * 1.4),
      round(top - tail * 1.4),
      round(right - left + tail * 2.8),
      round(bottom - top + tail * 2.8),
    ],
  };
}

export const CUTS: Record<DishId, Cut> = {
  biryani: build("biryani"),
  tagine: build("tagine"),
  kofta: build("kofta"),
  karahi: build("karahi"),
  roast: build("roast"),
  soup: build("soup"),
  chops: build("chops"),
  pie: build("pie"),
};
