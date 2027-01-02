/**
 * The house as real geometry. Everything is measured in metres, seen through one fixed camera and
 * drawn as SVG paths. Each part knows the weeks in which it arrives (and sometimes leaves), so the
 * drawing for any week, whole or broken, can be worked out forwards and backwards.
 * x runs along the long front, y goes up, z goes away from the front.
 */

export type Point = [x: number, y: number, z: number];
type Flat = [number, number];
type Face = Point[];
type Layer = { fill?: string; stroke?: string; width?: number; faces?: Face[]; d?: string };
type Move = (p: Point, e: number) => Point;
export type Part = {
  id: string;
  span: Flat;
  out?: Flat;
  opacity?: number;
  move?: Move;
  layers: Layer[];
};

/* Camera */

export const VIEW = { width: 1200, horizon: 345, box: "80 70 1040 700" };
const EYE: Point = [-9, 4.2, -18.5];
const FOCAL = 1650;
const turn = Math.atan2(14.2, 21.5);
const cos = Math.cos(turn);
const sin = Math.sin(turn);

const project = ([x, y, z]: Point): Flat => {
  const dx = x - EYE[0];
  const dz = z - EYE[2];
  const depth = dx * sin + dz * cos;
  return [
    VIEW.width / 2 + (FOCAL * (dx * cos - dz * sin)) / depth,
    VIEW.horizon - (FOCAL * (y - EYE[1])) / depth,
  ];
};

const normal = ([a, b, c]: Face): Point => {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
};
const towards = (n: Point, from: Point, to: Point) =>
  n[0] * (to[0] - from[0]) + n[1] * (to[1] - from[1]) + n[2] * (to[2] - from[2]);

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const settle = (t: number) => 1 - (1 - t) ** 3;
const round = (v: number) => Math.round(v * 10) / 10;

/* What a part looks like in a given week */

export const phase = (part: Part, week: number) => {
  const t = clamp((week - part.span[0]) / (part.span[1] - part.span[0]));
  const gone = part.out ? clamp((week - part.out[0]) / (part.out[1] - part.out[0])) : 0;
  return { t, gone };
};

export const draw = (part: Part, { t, gone }: { t: number; gone: number }) => {
  const shown = Math.min(1, t * (part.move ? 4 : 1)) * (1 - gone) * (part.opacity ?? 1);
  const e = settle(t);
  const paths = part.layers.map((layer) => {
    if (layer.d) return layer.d;
    let d = "";
    for (const face of layer.faces ?? []) {
      const at = part.move ? face.map((p) => (part.move as Move)(p, e)) : face;
      if (layer.fill && at.length > 2 && towards(normal(at), at[0], EYE) <= 0) continue;
      d += `M${at.map((p) => project(p).map(round).join(" ")).join("L")}${layer.fill ? "Z" : ""}`;
    }
    return d;
  });
  return { opacity: Math.round(shown * 1000) / 1000, paths };
};

/* Shapes */

type Tone = "top" | "front" | "side" | "under";
type Solid = { tone: Tone; face: Face }[];

/** A convex outline pulled along an axis. Along x the outline is (z, y), along z it is (x, y). */
const prism = (axis: "x" | "z", outline: Flat[], from: number, to: number, lift = 0): Solid => {
  const at = ([u, y]: Flat, w: number): Point =>
    axis === "x" ? [w, y + lift, u] : [u, y + lift, w];
  const near = outline.map((p) => at(p, from));
  const far = outline.map((p) => at(p, to));
  const all = [...near, ...far];
  const middle = [0, 1, 2].map((i) => all.reduce((s, p) => s + p[i], 0) / all.length) as Point;
  const faces = [
    near,
    far,
    ...near.map((p, i) => {
      const j = (i + 1) % near.length;
      return [p, near[j], far[j], far[i]];
    }),
  ];
  return faces.map((face) => {
    const n = normal(face);
    const out = towards(n, middle, face[0]) > 0;
    const size = Math.hypot(...n) * (out ? 1 : -1);
    const [nx, ny] = [n[0] / size, n[1] / size];
    const tone: Tone =
      Math.abs(nx) > 0.7 ? "side" : ny > 0.3 ? "top" : ny < -0.3 ? "under" : "front";
    return { tone, face: out ? face : [...face].reverse() };
  });
};

const rect = (a: number, b: number, low: number, high: number): Flat[] => [
  [a, low],
  [b, low],
  [b, high],
  [a, high],
];
const box = (x: Flat, y: Flat, z: Flat, lift = 0) => prism("z", rect(...x, ...y), ...z, lift);

const paint = (
  solids: Solid[],
  tones: Partial<Record<Tone, string>>,
  order: Tone[] = ["under", "side", "top", "front"],
  edge?: string,
): Layer[] =>
  order
    .filter((tone) => tones[tone])
    .map((tone) => ({
      fill: tones[tone],
      stroke: edge ?? tones[tone],
      width: 0.7,
      faces: solids
        .flat()
        .filter((f) => f.tone === tone)
        .map((f) => f.face),
    }));

/* Ways of arriving */

const drop =
  (height: number): Move =>
  ([x, y, z], e) => [x, y + height * (1 - e), z];

/** Tip up around a line on the floor, as walls are raised. */
const tip =
  (axis: "x" | "z", line: number, inwards: 1 | -1): Move =>
  ([x, y, z], e) => {
    const angle = ((1 - e) * Math.PI) / 2;
    const up = y - FLOOR;
    const over = (axis === "x" ? x : z) - line;
    const lean = line + over * Math.cos(angle) + inwards * up * Math.sin(angle);
    const rise = FLOOR + up * Math.cos(angle) - inwards * over * Math.sin(angle);
    return axis === "x" ? [lean, rise, z] : [x, rise, lean];
  };

const spread =
  (from: Point): Move =>
  ([x, y, z], e) => [
    from[0] + (x - from[0]) * e,
    from[1] + (y - from[1]) * e,
    from[2] + (z - from[2]) * e,
  ];

/* Measures of the house */

const LONG = 11;
const DEEP = 7;
const WALL = 3;
const FLOOR = 0.3;
const PITCH = 0.9;
const RIDGE = DEEP / 2;
const rafterTop = (z: number) => WALL + 0.2 + PITCH * Math.min(z, DEEP - z);

type Opening = { id: string; u: Flat; y: Flat; panes: number };
const FRONT: Opening[] = [
  { id: "glass", u: [1.1, 4.7], y: [0.06, 2.3], panes: 3 },
  { id: "door", u: [5.9, 6.9], y: [0.06, 2.3], panes: 0 },
  { id: "window", u: [8.1, 10], y: [0.95, 2.3], panes: 2 },
];
const SIDE: Opening[] = [
  { id: "left", u: [1.1, 2.4], y: [0.5, 2.3], panes: 1 },
  { id: "right", u: [4.6, 5.9], y: [0.5, 2.3], panes: 1 },
  { id: "attic", u: [2.75, 4.25], y: [3.35, 4.75], panes: 2 },
];

/* Colours of the drawing */

const WOOD = { top: "#f6dcae", front: "#ebc48a", side: "#c8965a", under: "#a87744" };
const CLAY = { front: "#d26a3f", side: "#a94c2a" };
const ROOF = { top: "#2c6451", front: "#173f32", side: "#1b4537", under: "#12322a" };
const STONE = { top: "#eeeeea", front: "#cfd1cd", side: "#aeb3b1" };
const DECK = { top: "#dcae78", front: "#b98550", side: "#966638" };
const DARK = "#163a2f";

/* Ground and plot */

const plotCorners: Flat[] = [
  [-2, -3],
  [13.2, -3],
  [13.2, 9.5],
  [-2, 9.5],
];
const stringCorners: Flat[] = [
  [-0.7, -0.7],
  [LONG + 0.7, -0.7],
  [LONG + 0.7, DEEP + 0.7],
  [-0.7, DEEP + 0.7],
];
const ground = (corners: Flat[], y = 0): Face =>
  corners.map(([x, z]) => [x, y, z]).reverse() as Face;

const peg = (id: string, [x, z]: Flat, tall: number, start: number, out: Flat): Part => ({
  id,
  span: [start, start + 0.5],
  out,
  move: drop(1.4),
  layers: [
    ...paint([box([x - 0.06, x + 0.06], [0, tall], [z - 0.06, z + 0.06])], WOOD),
    ...paint([box([x - 0.07, x + 0.07], [tall - 0.22, tall + 0.02], [z - 0.07, z + 0.07])], {
      top: "#ee8a5c",
      ...CLAY,
    }),
  ],
});

/* Shadow on the ground, sun from the front right */

const hull = (points: Flat[]) => {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Flat[]) => {
    const line: Flat[] = [];
    for (const p of list) {
      while (line.length > 1) {
        const [a, b] = line.slice(-2);
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        line.pop();
      }
      line.push(p);
    }
    return line.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
};
const shade = ([x, y, z]: Point): Flat => [x - 0.55 * y, z + 0.5 * y];
const houseShadow = hull(
  [0, LONG].flatMap((x) =>
    (
      [
        [x, 0, 0],
        [x, 0, DEEP],
        [x + (x ? 0.4 : -0.4), 3, -0.55],
        [x + (x ? 0.4 : -0.4), 3, DEEP + 0.55],
        [x + (x ? 0.4 : -0.4), 6.87, RIDGE],
      ] as Point[]
    ).map(shade),
  ),
);

/* Frame */

const stud = (u: number, low: number, high: number) => rect(u, u + 0.13, low, high);
const plates = (long: number) => [rect(0, long, 0, 0.14), rect(0, long, WALL - 0.16, WALL)];
const around = ({ u, y }: Opening) => [
  rect(u[0] - 0.13, u[1] + 0.13, y[1], y[1] + 0.18),
  ...(y[0] > 0.2 ? [rect(u[0], u[1], y[0] - 0.14, y[0])] : []),
];
const studs = (list: number[]) => list.map((u) => stud(u, 0.14, WALL - 0.16));
const short = (list: number[]) => list.map((u) => stud(u, 2.48, WALL - 0.16));

const frontFrame = [
  ...plates(LONG),
  ...FRONT.flatMap(around),
  ...studs([0, 0.97, 4.7, 5.77, 6.9, 7.97, 10, 10.87]),
  ...short([2.1, 3.4, 8.98]),
  stud(8.98, 0.14, 0.81),
];
const sideFrame = [
  ...plates(DEEP),
  ...SIDE.slice(0, 2).flatMap(around),
  ...studs([0, 0.97, 2.4, 3.44, 4.47, 5.9, 6.87]),
];
const backFrame = [
  ...plates(LONG),
  ...studs([0, 1.1, 2.2, 3.3, 4.4, 5.5, 6.6, 7.7, 8.8, 9.9, 10.87]),
];
const rightFrame = [...plates(DEEP), ...studs([0, 1.15, 2.3, 3.44, 4.6, 5.75, 6.87])];

const along = (outlines: Flat[][], z: Flat) =>
  paint(
    outlines.map((o) => prism("z", o, ...z, FLOOR)),
    WOOD,
    ["under", "side", "top", "front"],
  );
const across = (outlines: Flat[][], x: Flat) =>
  paint(
    outlines.map((o) => prism("x", o, ...x, FLOOR)),
    WOOD,
    ["under", "front", "top", "side"],
  );

const TRUSSES = 7;
const truss = (i: number): Part => {
  const x = (i * (LONG - 0.14)) / (TRUSSES - 1);
  const slope = (z: number, off: number): Flat => [z, WALL + 0.2 - off + PITCH * z];
  const front: Flat[] = [slope(-0.5, 0), slope(RIDGE, 0), slope(RIDGE, 0.24), slope(-0.5, 0.24)];
  const back = front.map(([z, y]): Flat => [DEEP - z, y]);
  const inner =
    i === 0
      ? [
          stud(2.62, WALL, rafterTop(2.62) - 0.2),
          stud(4.25, WALL, rafterTop(4.38) - 0.2),
          rect(2.62, 4.38, 4.75, 4.9),
          rect(2.75, 4.25, 3.21, 3.35),
        ]
      : [rect(1.75, DEEP - 1.75, 4.5, 4.66)];
  const start = 10.5 + (TRUSSES - 1 - i) * 0.27;
  return {
    id: `truss-${i}`,
    span: [start, start + 0.75],
    out: [16.2, 16.6],
    move: drop(3.2),
    layers: across([back, ...inner, front], [x, x + 0.14]),
  };
};

/* Roof */

const sheet = (id: string, side: "front" | "back", x: Flat, span: Flat): Part => {
  const at = (z: number, off: number): Flat => [
    side === "front" ? z : DEEP - z,
    WALL + 0.2 + off + PITCH * z,
  ];
  const outline = [at(-0.6, 0), at(RIDGE, 0), at(RIDGE, 0.24), at(-0.6, 0.24)];
  const seams: Face[] = [];
  for (let s = x[0] + 0.4917; s < x[1] - 0.01; s += 0.4917)
    seams.push([at(-0.6, 0.245), at(RIDGE, 0.245)].map(([z, y]) => [s, y + FLOOR, z]));
  return {
    id,
    span,
    move: drop(2.6),
    layers: [
      ...paint([prism("x", outline, ...x, FLOOR)], ROOF),
      ...(side === "front" ? [{ stroke: "#1d4b3c", width: 1.3, faces: seams }] : []),
    ],
  };
};
const SHEETS = 6;
const roofWidth = (LONG + 0.8) / SHEETS;

/* Boards: upright strips cut around the openings */

const onFront = (u: number, y: number, off = 0.03): Point => [u, y + FLOOR, -off];
const onSide = (u: number, y: number, off = 0.03): Point => [-off, y + FLOOR, u];
/** Faces on a wall, wound so that they look outwards. */
const wallFace = (on: typeof onFront, outline: Flat[], off?: number): Face => {
  const face = outline.map(([u, y]) => on(u, y, off));
  return on === onFront ? face.reverse() : face;
};

const boards = (
  name: string,
  on: typeof onFront,
  long: number,
  top: (u: number) => number,
  openings: Opening[],
  fill: string,
  line: string,
  start: number,
): Part[] => {
  const cuts = new Set([-0.035, long + 0.01, ...openings.flatMap((o) => o.u)]);
  for (let u = 1.1; u < long - 0.3; u += 1.1) cuts.add(Math.round(u * 100) / 100);
  if (on === onSide) cuts.add(RIDGE);
  const edges = [...cuts].sort((a, b) => a - b);
  const pace = 1.7 / edges.length;
  return edges.slice(1).map((b, i) => {
    const a = edges[i];
    const holes = openings
      .filter((o) => o.u[0] < b - 0.01 && o.u[1] > a + 0.01)
      .sort((p, q) => p.y[0] - q.y[0]);
    const spans: [number, number | null][] = [];
    let low = -0.12;
    for (const hole of holes) {
      spans.push([low, hole.y[0]]);
      low = hole.y[1];
    }
    spans.push([low, null]);
    const joints: number[] = [];
    for (let k = Math.ceil((a + 0.02) / 0.275); k * 0.275 < b; k++) joints.push(k * 0.275);
    return {
      id: `${name}-${i}`,
      span: [start + i * pace, start + i * pace + 0.6],
      move: drop(0.9),
      layers: [
        {
          fill,
          stroke: fill,
          width: 0.7,
          faces: spans.map(([y0, y1]) =>
            wallFace(on, [
              [a, y0],
              [b, y0],
              [b, y1 ?? top(b)],
              [a, y1 ?? top(a)],
            ]),
          ),
        },
        {
          stroke: line,
          width: 1,
          faces: joints.flatMap((u) =>
            spans.map(([y0, y1]) => [on(u, y0, 0.035), on(u, y1 ?? top(u), 0.035)]),
          ),
        },
      ],
    };
  });
};

/* Windows by day and by evening */

const panes = ({ u, y, panes: count }: Opening): Flat[][] => {
  const inner = u[1] - u[0] - 0.09;
  return Array.from({ length: count }, (_, i) =>
    rect(
      u[0] + 0.09 + (i * inner) / count,
      u[0] + ((i + 1) * inner) / count,
      y[0] + 0.09,
      y[1] - 0.09,
    ),
  );
};
const glint = ([[a, low], [b], [, high]]: Flat[]): Flat[] => {
  const w = b - a;
  return [
    [a + w * 0.08, low],
    [a + w * 0.38, low],
    [a + w * 0.92, high],
    [a + w * 0.62, high],
  ];
};

/** The frame covers the cut edge of the boards. */
const casing = ({ u, y }: Opening) => rect(u[0] - 0.04, u[1] + 0.04, y[0] - 0.03, y[1] + 0.04);

const windowParts = (on: typeof onFront, openings: Opening[], start: number): Part[] =>
  openings.map((o, i) => ({
    id: `window-${o.id}`,
    span: [start + i * 0.28, start + i * 0.28 + 0.7],
    move: drop(0.5),
    layers:
      o.id === "door"
        ? [
            { fill: DARK, faces: [wallFace(on, casing(o), 0.05)] },
            {
              fill: "#2f6b57",
              faces: [wallFace(on, rect(o.u[0] + 0.07, o.u[1] - 0.07, 0.1, 2.23), 0.06)],
            },
            { fill: "#9cc7d8", faces: [wallFace(on, rect(6.52, 6.7, 0.55, 2.02), 0.07)] },
            { stroke: "#f3dfb8", width: 2.6, faces: [[on(6.1, 0.95, 0.1), on(6.1, 1.35, 0.1)]] },
          ]
        : [
            { fill: DARK, faces: [wallFace(on, casing(o), 0.05)] },
            {
              fill: on === onFront ? "#9fcbe0" : "#6f9fb8",
              faces: panes(o).map((p) => wallFace(on, p, 0.06)),
            },
            {
              fill: on === onFront ? "#c9e5f0" : "#8db9cd",
              faces: panes(o).map((p) => wallFace(on, glint(p), 0.065)),
            },
          ],
  }));

const lightParts = (on: typeof onFront, openings: Opening[], starts: number[]): Part[] =>
  openings.map((o, i) => ({
    id: `light-${o.id}`,
    span: [starts[i], starts[i] + 0.5],
    layers:
      o.id === "door"
        ? [{ fill: "#ffdc8f", faces: [wallFace(on, rect(6.52, 6.7, 0.55, 2.02), 0.07)] }]
        : [
            { fill: "url(#first-call-glow)", faces: panes(o).map((p) => wallFace(on, p, 0.06)) },
            ...(o.id === "glass" ? room : []),
          ],
  }));

/** A lamp over a table, seen through the big window. */
const room: Layer[] = [
  { stroke: "#8a5a2b", width: 1.6, faces: [[onFront(2.9, 2.2), onFront(2.9, 1.72)]] },
  {
    fill: "#8a4a24",
    faces: [
      wallFace(onFront, [
        [2.5, 1.5],
        [3.3, 1.5],
        [3.06, 1.74],
        [2.74, 1.74],
      ]),
    ],
  },
  {
    fill: "#a5672f",
    faces: [
      rect(2.45, 3.4, 0.74, 0.82),
      rect(2.55, 2.63, 0.15, 0.74),
      rect(3.22, 3.3, 0.15, 0.74),
    ].map((o) => wallFace(onFront, o)),
  },
  {
    stroke: DARK,
    width: 4.6,
    faces: [2.28, 3.48].map((u) => [onFront(u, 0.12), onFront(u, 2.24)]),
  },
];

/* Trees behind the house, in picture units */

const spruce = (x: number, base: number, high: number): Layer[] => {
  const tiers = 4;
  const edge = (side: 1 | -1) => {
    let d = "";
    for (let i = 1; i <= tiers; i++) {
      const y = base - high + (high * 0.94 * i) / tiers;
      const w = high * 0.21 * (i / tiers) ** 0.85;
      d += `L${round(x + side * w)} ${round(y)}`;
      if (i < tiers) d += `L${round(x + side * w * 0.5)} ${round(y - high * 0.02)}`;
    }
    return `M${x} ${round(base - high)}${d}L${x} ${round(base - high * 0.06)}Z`;
  };
  return [
    { fill: "#4a3b2c", d: `M${x - 3} ${base - high * 0.08}H${x + 3}V${base}H${x - 3}Z` },
    { fill: "#2a5f4d", d: edge(-1) },
    { fill: "#3b7a62", d: edge(1) },
  ];
};

const ALWAYS: Flat = [-2, -1];
const WHOLE = "M-400 -400H1600V1240H-400Z";
const { horizon } = VIEW;

const pathStones = [-1.35, -2.35, -3.35, -4.35, -5.35].map(
  (z, i): Part => ({
    id: `stone-${i}`,
    span: [20 + i * 0.25, 20.6 + i * 0.25],
    move: drop(0.5),
    layers: paint([box([5.85, 6.95], [0, 0.07], [z - 0.36, z + 0.36])], STONE),
  }),
);

const deck = [0, 1, 2, 3].map((i): Part => {
  const z: Flat = [-0.56 - i * 0.52, -0.04 - i * 0.52];
  return {
    id: `deck-${i}`,
    span: [18.3 + i * 0.4, 19 + i * 0.4],
    move: drop(0.9),
    layers: [
      ...paint([box([0.7, 5.1], [0, 0.26], z)], DECK),
      {
        stroke: "#b98550",
        width: 1,
        faces: [z[0], z[0] + 0.26].map((at) => [
          [0.7, 0.262, at],
          [5.1, 0.262, at],
        ]),
      },
    ],
  };
});

const side = (u: number) => rafterTop(u);

/** Every part, from the farthest to the nearest. */
export const PARTS: Part[] = [
  { id: "evening", span: [21, 25.4], layers: [{ fill: "url(#first-call-evening)", d: WHOLE }] },
  {
    id: "land",
    span: ALWAYS,
    layers: [
      {
        fill: "#8fb7a3",
        d: `M-400 ${horizon - 30}C-180 ${horizon - 74} 60 ${horizon - 66} 300 ${horizon - 34}S800 ${horizon - 96} 1060 ${horizon - 70}S1420 ${horizon - 44} 1600 ${horizon - 60}V${horizon + 20}H-400Z`,
      },
      { fill: "#9fc384", d: `M-400 ${horizon}H1600V1240H-400Z` },
      {
        fill: "#8ab673",
        d: `M-400 ${horizon}H1600V${horizon + 34}C1100 ${horizon + 20} 500 ${horizon + 52} -400 ${horizon + 30}Z`,
      },
      ...spruce(1010, horizon + 34, 250),
      ...spruce(1120, horizon + 48, 318),
      ...spruce(96, horizon + 36, 190),
      { fill: "#b5d49a", faces: [ground(plotCorners)] },
    ],
  },
  {
    id: "soil",
    span: [3, 4.4],
    out: [20, 21.6],
    move: spread([5.5, 0, 3.5]),
    layers: [
      {
        fill: "#b88a63",
        faces: [
          ground([
            [-1.3, -1.3],
            [LONG + 1.3, -1.3],
            [LONG + 1.3, DEEP + 1.3],
            [-1.3, DEEP + 1.3],
          ]),
        ],
      },
    ],
  },
  ...[
    { id: "shadow-frame", span: [10.5, 13] as Flat },
    { id: "shadow-roof", span: [13.2, 16] as Flat },
  ].map((s) => ({
    ...s,
    opacity: 0.16,
    layers: [{ fill: "#123a3a", faces: [ground(houseShadow)] }],
  })),
  peg("stake-3", plotCorners[3], 1.1, 0.9, [20, 21]),
  peg("stake-2", plotCorners[2], 1.1, 0.7, [20, 21]),
  peg("peg-3", stringCorners[3], 0.75, 1.7, [6.2, 6.9]),
  peg("peg-2", stringCorners[2], 0.75, 1.5, [6.2, 6.9]),
  ...[2, 3, 1, 0].map((i): Part => {
    const [a, b] = [stringCorners[i], stringCorners[(i + 1) % 4]];
    return {
      id: `string-${i}`,
      span: [1.9 + i * 0.25, 2.3 + i * 0.25],
      out: [5.8, 6.4],
      move: spread([a[0], 0.6, a[1]]),
      layers: [
        {
          stroke: "#d6532a",
          width: 2.4,
          faces: [
            [
              [a[0], 0.6, a[1]],
              [b[0], 0.6, b[1]],
            ],
          ],
        },
      ],
    };
  }),
  {
    id: "slab",
    span: [4.3, 6.9],
    move: ([x, y, z], e) => [LONG + 0.1 - (LONG + 0.1 - x) * e, y * Math.min(1, e * 2), z],
    layers: paint([box([-0.1, LONG + 0.1], [0, FLOOR], [-0.1, DEEP + 0.1])], STONE),
  },
  peg("peg-0", stringCorners[0], 0.75, 1.1, [6.2, 6.9]),
  peg("peg-1", stringCorners[1], 0.75, 1.3, [6.2, 6.9]),

  {
    id: "frame-back",
    span: [7.05, 8.3],
    move: tip("z", DEEP, -1),
    layers: along(backFrame, [DEEP - 0.16, DEEP]),
  },
  {
    id: "frame-right",
    span: [7.9, 9.15],
    move: tip("x", LONG, -1),
    layers: across(rightFrame, [LONG - 0.16, LONG]),
  },
  {
    id: "lining",
    span: [13.1, 14],
    layers: [
      {
        fill: "#c79562",
        faces: [
          [
            [0, FLOOR, DEEP - 0.17],
            [0, FLOOR + WALL, DEEP - 0.17],
            [LONG, FLOOR + WALL, DEEP - 0.17],
            [LONG, FLOOR, DEEP - 0.17],
          ],
        ],
      },
      {
        fill: "#ad7c4c",
        faces: [
          [
            [LONG - 0.17, FLOOR, 0],
            [LONG - 0.17, FLOOR, DEEP],
            [LONG - 0.17, FLOOR + WALL, DEEP],
            [LONG - 0.17, FLOOR + WALL, 0],
          ],
        ],
      },
    ],
  },
  ...[2, 1, 0].map((i) =>
    sheet(
      `back-${i}`,
      "back",
      [i * (LONG / 3) + (i ? 0 : 0.02), (i + 1) * (LONG / 3) + (i === 2 ? 0.4 : 0)],
      [13 + (2 - i) * 0.25, 13.7 + (2 - i) * 0.25],
    ),
  ),
  {
    id: "frame-front",
    span: [9.55, 10.8],
    move: tip("z", 0, 1),
    layers: along(frontFrame, [0, 0.16]),
  },
  {
    id: "frame-left",
    span: [8.75, 10],
    move: tip("x", 0, 1),
    layers: across(sideFrame, [0, 0.16]),
  },
  {
    id: "ridge",
    span: [12.3, 13],
    move: drop(3),
    layers: across([rect(RIDGE - 0.07, RIDGE + 0.07, 5.9, 6.3)], [0, LONG]),
  },
  ...Array.from({ length: TRUSSES }, (_, i) => truss(TRUSSES - 1 - i)),

  ...boards("front", onFront, LONG, () => WALL + 0.1, FRONT, CLAY.front, "#b9562f", 14.7),
  ...boards("side", onSide, DEEP, side, SIDE, CLAY.side, "#8f3e21", 14.5),
  ...windowParts(onSide, SIDE, 16.4),
  ...windowParts(onFront, FRONT, 16.9),
  {
    id: "eave-shadow",
    span: [14, 15.6],
    opacity: 0.3,
    layers: [
      { fill: "#3b1608", faces: [wallFace(onFront, rect(-0.03, LONG, 2.42, WALL + 0.1), 0.08)] },
    ],
  },
  sheet("back-verge", "back", [-0.4, 0], [13.9, 14.6]),
  {
    id: "flue",
    span: [15, 15.7],
    move: drop(1.5),
    layers: [
      ...paint([box([7.75, 8.15], [5.6, 7.35], [3.75, 4.15], FLOOR)], {
        top: "#3a4a46",
        front: "#2b3936",
        side: "#1c2725",
      }),
    ],
  },
  ...Array.from({ length: SHEETS }, (_, k) => {
    const i = SHEETS - 1 - k;
    const x = -0.4 + i * roofWidth;
    return sheet(`roof-${i}`, "front", [x, x + roofWidth], [13.3 + k * 0.24, 14.1 + k * 0.24]);
  }),

  {
    id: "doorstep",
    span: [19.6, 20.2],
    move: drop(0.7),
    layers: paint([box([5.75, 7.05], [0, 0.18], [-0.85, -0.1])], STONE),
  },
  ...pathStones,
  ...deck,
  peg("stake-1", plotCorners[1], 1.1, 0.5, [20, 21]),
  peg("stake-0", plotCorners[0], 1.1, 0.2, [20, 21]),

  {
    id: "dusk",
    span: [21, 25.4],
    opacity: 0.3,
    layers: [{ fill: "#12305a", d: WHOLE }],
  },
  {
    id: "spill",
    span: [23.6, 24.6],
    opacity: 0.38,
    layers: [
      {
        fill: "url(#first-call-spill)",
        faces: [
          ground(
            [
              [0.75, -2.1],
              [5.05, -2.1],
              [4.7, -0.05],
              [1.1, -0.05],
            ],
            0.265,
          ),
        ],
      },
    ],
  },
  ...lightParts(onFront, FRONT, [23.5, 24.6, 24.9]),
  ...lightParts(onSide, SIDE, [24.1, 24.4, 25.4]),
];
