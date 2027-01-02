/** Outlines of bottles and glass in millimetres, y upwards from the table, and the wine inside them. */
export type Shape = "square" | "slope" | "flute";
type Point = [number, number];

const sizes = {
  square: { r: 37, neck: 14.5, from: 184, to: 226, height: 300 },
  slope: { r: 40, neck: 14.5, from: 146, to: 242, height: 298 },
  flute: { r: 35, neck: 13.5, from: 138, to: 268, height: 330 },
};

export const sizeOf = (shape: Shape) => sizes[shape];

/** One side of a bottle from the foot to the mouth. */
function side(shape: Shape, inset: number): Point[] {
  const { r, neck, from, to, height } = sizes[shape];
  const points: Point[] = [
    [r - 6, 0],
    [r - 1.8, 1.8],
    [r, 6],
  ];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // The shoulder turns quickly at first and runs into the neck slowly.
    const e = (1 - Math.cos(Math.PI * t ** 0.86)) / 2;
    points.push([r + (neck - r) * e, from + (to - from) * t]);
  }
  points.push([neck, height]);
  return points.map(([x, y]) => [x - inset, Math.max(y, inset * 2)]);
}

const closed = (half: Point[]): Point[] => [
  ...half,
  ...half.map(([x, y]): Point => [-x, y]).reverse(),
];

const path = (points: Point[]) =>
  points.length
    ? `M${points.map(([x, y]) => `${x.toFixed(1)} ${(-y).toFixed(1)}`).join("L")}Z`
    : "M0 0";

export const outline = (shape: Shape) => path(closed(side(shape, 0)));

/** A strip that follows the side of the bottle, for light and shade. a and b are parts of the radius. */
export function strip(shape: Shape, a: number, b: number) {
  const rows = side(shape, 0).filter(([, y]) => y > 4 && y < sizes[shape].height - 1);
  return path([
    ...rows.map(([x, y]): Point => [x * a, y]),
    ...rows.map(([x, y]): Point => [x * b, y]).reverse(),
  ]);
}

function area(points: Point[]) {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}

/** The part of the shape that lies lower than h, where n points up. */
function below(points: Point[], n: Point, h: number) {
  const out: Point[] = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const da = a[0] * n[0] + a[1] * n[1] - h;
    const db = b[0] * n[0] + b[1] * n[1] - h;
    if (da <= 0) out.push(a);
    if (da < 0 !== db < 0) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

/** Fills a shape with so much wine that its surface is level, however the shape is held. */
function pourInto(points: Point[], amount: number, degrees: number) {
  if (amount <= 0.5) return path([]);
  const a = (degrees * Math.PI) / 180;
  const n: Point = [-Math.sin(a), Math.cos(a)];
  const heights = points.map(([x, y]) => x * n[0] + y * n[1]);
  let low = Math.min(...heights);
  let high = Math.max(...heights);
  for (let i = 0; i < 16; i++) {
    const middle = (low + high) / 2;
    if (area(below(points, n, middle)) < amount) low = middle;
    else high = middle;
  }
  return path(below(points, n, high));
}

const room = Object.fromEntries(
  (Object.keys(sizes) as Shape[]).map((shape) => {
    const points = closed(side(shape, 2));
    return [shape, { points, six: area(below(points, [0, 1], sizes[shape].to - 6)) }];
  }),
) as Record<Shape, { points: Point[]; six: number }>;

/** Wine in a bottle. Six glasses are a full one. */
export const wineIn = (shape: Shape, glasses: number, degrees = 0) =>
  pourInto(room[shape].points, (room[shape].six * glasses) / 6, degrees);

/* The glass */

export const RIM = 216;
const bowlSide: Point[] = [];
for (let i = 0; i <= 9; i++) {
  const a = (Math.PI / 2) * (i / 9);
  bowlSide.push([42 * Math.sin(a), 142 - 48 * Math.cos(a)]);
}
for (let i = 1; i <= 7; i++) {
  const t = i / 7;
  bowlSide.push([42 - 5.5 * (1 - Math.cos(Math.PI * t)), 142 + (RIM - 142) * t]);
}
const bowl = closed(bowlSide);
const bowlIn = closed(bowlSide.map(([x, y]) => [Math.max(0, x - 1.6), y + 1.2]));
const bowlRoom = area(bowlIn);

export const bowlPath = path(bowl);
export const footPath =
  "M-33 0C-33 -3 -6 -4 -2.6 -12L-1.9 -60L-3 -95H3L1.9 -60L2.6 -12C6 -4 33 -3 33 0Z";
/** Wine in the glass, 0 to 1 of a proper pour. */
export const wineInGlass = (part: number, degrees = 0) =>
  pourInto(bowlIn, bowlRoom * 0.37 * part, degrees);
/** About where the surface stands, for the end of the stream. */
export const surface = (part: number) => 96 + 42 * Math.sqrt(Math.max(0, part));
