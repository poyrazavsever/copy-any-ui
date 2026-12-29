import type { Feel, Pattern } from "./tiles";

/** Flat list of x, y pairs. */
export type Points = number[];

export type Cell = {
  /** The tile with its half joint all round, cut to the room. */
  cell: Points;
  /** The tile itself, cut to the room. */
  face: Points;
  second: boolean;
  /** Shade step, -2 to 2: no two fired tiles are quite alike. */
  shade: number;
  /** 0 in the far left corner, 1 in the corner nearest to you. */
  far: number;
};

const HALF_JOINT = 0.32;

function cut(points: Points, w: number, l: number): Points {
  let from = points;
  for (let side = 0; side < 4; side++) {
    const axis = side % 2;
    const limit = side < 2 ? 0 : axis === 0 ? w : l;
    const depth = (i: number) => {
      const v = from[i + axis] as number;
      return side < 2 ? v - limit : limit - v;
    };
    const to: Points = [];
    for (let i = 0; i < from.length; i += 2) {
      const j = (i + 2) % from.length;
      const a = depth(i);
      const b = depth(j);
      const ax = from[i] as number;
      const ay = from[i + 1] as number;
      if (a >= 0) to.push(ax, ay);
      if (a >= 0 !== b >= 0) {
        const t = a / (a - b);
        to.push(ax + ((from[j] as number) - ax) * t, ay + ((from[j + 1] as number) - ay) * t);
      }
    }
    from = to;
    if (from.length < 6) return [];
  }
  return from;
}

const box = (x: number, y: number, w: number, h: number, inset: number): Points => [
  x + inset,
  y + inset,
  x + w - inset,
  y + inset,
  x + w - inset,
  y + h - inset,
  x + inset,
  y + h - inset,
];

/** Every tile of a floor of w by l centimetres, seen from above, far left corner at 0, 0. */
export function layFloor(pattern: Pattern, w: number, l: number, joint = HALF_JOINT): Cell[] {
  const cells: Cell[] = [];
  const longest = Math.hypot(w, l);
  const turn = Math.SQRT1_2;

  const add = (x: number, y: number, tw: number, th: number, second: boolean, turned: boolean) => {
    const place = (p: Points): Points => {
      if (!turned) return p;
      const out: Points = [];
      for (let i = 0; i < p.length; i += 2) {
        const a = p[i] as number;
        const b = p[i + 1] as number;
        out.push((a - b) * turn, (a + b) * turn);
      }
      return out;
    };
    const cell = cut(place(box(x, y, tw, th, 0)), w, l);
    if (cell.length === 0) return;
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < cell.length; i += 2) {
      cx += cell[i] as number;
      cy += cell[i + 1] as number;
    }
    const n = cell.length / 2;
    const seed = Math.abs(Math.round(x * 7.3 + y * 12.7 + x * y * 0.31)) % 11;
    cells.push({
      cell,
      face: cut(place(box(x, y, tw, th, joint)), w, l),
      second,
      shade: (seed % 5) - 2,
      far: Math.hypot(cx / n, cy / n) / longest,
    });
  };

  if (pattern === "herringbone") {
    const unit = 10;
    const aMax = Math.ceil(((w + l) * turn) / unit);
    const bMin = -Math.ceil((w * turn) / unit) - 2;
    const bMax = Math.ceil((l * turn) / unit);
    for (let b = bMin; b <= bMax; b++) {
      for (let a = -2; a <= aMax; a++) {
        const k = (((a - b) % 4) + 4) % 4;
        if (k === 0) add(a * unit, b * unit, unit * 2, unit, false, true);
        if (k === 3) add(a * unit, b * unit, unit, unit * 2, false, true);
      }
    }
    return cells;
  }

  const th = pattern === "brick" ? 10 : 20;
  for (let row = 0; row * th < l; row++) {
    const shift = pattern === "brick" && row % 2 === 1 ? -10 : 0;
    for (let col = 0; col * 20 + shift < w; col++) {
      const second = pattern === "chequer" && (row + col) % 2 === 1;
      add(col * 20 + shift, row * th, 20, th, second, false);
    }
  }
  return cells;
}

/* Colour */

export function mix(a: string, b: string, t: number): string {
  const read = (hex: string, at: number) => Number.parseInt(hex.slice(at, at + 2), 16);
  const part = (at: number) =>
    Math.round(read(a, at) + (read(b, at) - read(a, at)) * t)
      .toString(16)
      .padStart(2, "0");
  return `#${part(1)}${part(3)}${part(5)}`;
}

const SPREAD: Record<Feel, number> = { matt: 0.022, glossy: 0.04, rough: 0.05 };

export function shadeOf(colour: string, feel: Feel, step: number): string {
  const amount = step * SPREAD[feel];
  return amount < 0 ? mix(colour, "#04181d", -amount) : mix(colour, "#ffffff", amount);
}

/* The room, seen through one fixed lens */

export type Project = (x: number, v: number, height?: number) => [number, number];
export type Lens = { project: Project; perCm: (v: number) => number };

const NEAR = 2.2;

/** The room is scaled to fill the picture; its nearest edge always lies on the lower edge. */
export function lensFor(w: number, l: number, viewW: number, viewH: number): Lens {
  const scale = Math.max(w / 300, l / 400) * 100;
  const f = (NEAR * 1.03 * viewW) / 3;
  const drop = 2.18 * viewH;
  const eye = drop / f;
  const horizon = viewH - drop / NEAR;
  const vanish = viewW * 0.56;
  const centre = viewW * 0.5;
  const depth = (v: number) => NEAR + (l - v) / scale;
  return {
    perCm: (v) => f / depth(v) / scale,
    project: (x, v, height = 0) => {
      const z = depth(v);
      return [
        vanish + ((centre - vanish) * NEAR) / z + (f * (x - w / 2)) / scale / z,
        horizon + (f * (eye - height / scale)) / z,
      ];
    },
  };
}

export type Shape = {
  key: string;
  points: Points;
  fill: string;
  opacity?: number;
  /** A second colour, blended along x0, y0, x1, y1. */
  to?: { colour: string; axis: [number, number, number, number] };
  /** Drawn as a round line of this width instead of a surface. */
  line?: number;
};

type Spot = [number, number, number?];

export function placed(lens: Lens, spots: Spot[]): Points {
  return spots.flatMap(([x, v, h]) => lens.project(x, v, h ?? 0));
}

/** Walls and skirting, behind the floor. */
export function wallShapes(
  lens: Lens,
  w: number,
  l: number,
  viewH: number,
  paint: string,
): Shape[] {
  const scale = Math.max(w / 300, l / 400);
  const top = 420 * scale;
  const front = l + 175 * scale;
  const skirt = 9;
  const left = mix(paint, "#0c3a44", 0.17);
  const right = mix(paint, "#ffffff", 0.24);
  const side = (x: number, height: number): Spot[] => [
    [x, 0, 0],
    [x, front, 0],
    [x, front, height],
    [x, 0, height],
  ];
  const back = (height: number): Spot[] => [
    [0, 0, 0],
    [w, 0, 0],
    [w, 0, height],
    [0, 0, height],
  ];
  return [
    {
      key: "back",
      points: placed(lens, back(top)),
      fill: mix(paint, "#ffffff", 0.12),
      to: { colour: paint, axis: [0, 0, 0, viewH * 0.4] },
    },
    { key: "left", points: placed(lens, side(0, top)), fill: left },
    { key: "right", points: placed(lens, side(w, top)), fill: right },
    { key: "skirt-back", points: placed(lens, back(skirt)), fill: "#f7faf9" },
    { key: "skirt-left", points: placed(lens, side(0, skirt)), fill: "#d3dedd" },
    { key: "skirt-right", points: placed(lens, side(w, skirt)), fill: "#ffffff" },
  ];
}

/** The floor before a tile is on it: one sheet in the joint colour. */
export function bedShape(lens: Lens, w: number, l: number, joint: string): Shape {
  const spots: Spot[] = [
    [0, 0],
    [w, 0],
    [w, l],
    [0, l],
  ];
  return { key: "bed", points: placed(lens, spots), fill: joint };
}

function hull(points: Points): Points {
  const list: [number, number][] = [];
  for (let i = 0; i < points.length; i += 2) {
    list.push([points[i] as number, points[i + 1] as number]);
  }
  list.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (from: [number, number][]) => {
    const out: [number, number][] = [];
    for (const p of from) {
      while (out.length > 1) {
        const a = out[out.length - 2] as [number, number];
        const b = out[out.length - 1] as [number, number];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(list), ...half([...list].reverse())].flat();
}

function tub(x: number, v: number, long: number, deep: number, height: number): Spot[] {
  const spots: Spot[] = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const c = Math.cos(a);
    const d = Math.sin(a);
    spots.push([
      x + (Math.sign(c) * Math.abs(c) ** 0.7 * long) / 2,
      v + (Math.sign(d) * Math.abs(d) ** 0.7 * deep) / 2,
      height,
    ]);
  }
  return spots;
}

/** Light and the bath, in front of the floor. The bath waits outside if the room is too small. */
export function thingShapes(lens: Lens, w: number, l: number, feel: Feel, towel: string): Shape[] {
  const shapes: Shape[] = [];
  const [, backY] = lens.project(0, 0);
  const [, frontY] = lens.project(0, l);

  if (feel === "glossy") {
    shapes.push({
      key: "gloss",
      points: placed(lens, [
        [0, 0],
        [w, 0],
        [w, l],
        [0, l],
      ]),
      fill: "rgba(255, 255, 255, 0.42)",
      to: {
        colour: "rgba(255, 255, 255, 0)",
        axis: [0, backY, 0, backY + (frontY - backY) * 0.62],
      },
    });
  }

  for (const [key, a, b] of [
    ["pane-1", 0.36, 0.52],
    ["pane-2", 0.55, 0.74],
  ] as const) {
    shapes.push({
      key,
      points: placed(lens, [
        [w * 0.05, l * (a + 0.07)],
        [w * 0.5, l * a],
        [w * 0.5, l * b],
        [w * 0.05, l * (b + 0.09)],
      ]),
      fill: "#ffffff",
      opacity: feel === "glossy" ? 0.24 : 0.13,
    });
  }

  if (w < 200 || l < 140) return shapes;

  const x = w - 104;
  const v = 56;
  const rim = placed(lens, tub(x, v, 164, 76, 58));
  const foot = placed(lens, tub(x, v, 124, 48, 0));
  const [bodyL] = lens.project(x - 82, v + 30, 40);
  const [bodyR] = lens.project(x + 82, v + 30, 40);
  const [, rimBack] = lens.project(x, v - 34, 58);
  const [, rimFront] = lens.project(x, v + 34, 58);
  shapes.push(
    {
      key: "bath-shadow",
      points: hull([...foot, ...placed(lens, tub(x + 20, v + 14, 142, 58, 0))]),
      fill: "#04181d",
      opacity: 0.26,
    },
    {
      key: "tap",
      points: placed(lens, [
        [x, 8, 0],
        [x, 8, 98],
        [x, 36, 98],
        [x, 36, 88],
      ]),
      fill: "#0b3a45",
      line: lens.perCm(20) * 3.4,
    },
    {
      key: "bath",
      points: hull([...rim, ...foot]),
      fill: "#ffffff",
      to: { colour: "#b9cbce", axis: [bodyL + (bodyR - bodyL) * 0.3, 0, bodyR, 0] },
    },
    { key: "rim", points: rim, fill: "#ffffff" },
    {
      key: "bowl",
      points: placed(lens, tub(x, v, 152, 64, 58)),
      fill: "#a9bfc3",
      to: { colour: "#e4eded", axis: [0, rimBack, 0, rimFront] },
    },
    {
      key: "towel",
      points: placed(lens, [
        [x - 52, v + 31, 59],
        [x - 14, v + 31, 59],
        [x - 14, v + 39, 58],
        [x - 14, v + 39, 17],
        [x - 52, v + 39, 17],
        [x - 52, v + 39, 58],
      ]),
      fill: towel,
    },
    {
      key: "towel-hem",
      points: placed(lens, [
        [x - 14, v + 39, 25],
        [x - 14, v + 39, 22],
        [x - 52, v + 39, 22],
        [x - 52, v + 39, 25],
      ]),
      fill: "#ffffff",
      opacity: 0.6,
    },
  );
  return shapes;
}

export function pathOf(points: Points, digits = 0): string {
  let d = "";
  for (let i = 0; i < points.length; i += 2) {
    const x = (points[i] as number).toFixed(digits);
    const y = (points[i + 1] as number).toFixed(digits);
    d += `${i === 0 ? "M" : "L"}${x} ${y}`;
  }
  return `${d}Z`;
}
