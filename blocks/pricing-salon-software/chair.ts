/**
 * A styling chair made of a few solid blocks. drawChair(turn) looks at it from slightly above and
 * returns flat outlines, so the chair can really turn. 0 faces you, -90 faces left, 90 faces right.
 */

type Point = [x: number, y: number, z: number];
type Flat = [x: number, y: number];
export type Tone = "seat" | "light" | "dark" | "frame" | "frameLight";
export type Face = { d: string; tone: Tone };
export type Drawing = { legs: string; wheels: string; faces: Face[] };

const TILT = (15 * Math.PI) / 180;
const DOWN = Math.sin(TILT);
const FLAT = Math.cos(TILT);
const r1 = (n: number) => Math.round(n * 10) / 10 + 0;

/** The outline around a cloud of points (convex hull). */
function outline(points: Flat[]) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (row: Flat[]) => {
    const out: Flat[] = [];
    for (const c of row) {
      while (out.length > 1) {
        const [a, b] = [out[out.length - 2], out[out.length - 1]];
        if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(c);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

const path = (points: Flat[]) => `M${points.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}Z`;

/** A rounded rectangle as points, one radius for the two upper corners and one for the lower. */
function rounded(w: number, top: number, bottom: number, upper: number, lower: number): Flat[] {
  const corners = [
    { x: w - upper, y: top - upper, r: upper, from: 0 },
    { x: upper - w, y: top - upper, r: upper, from: 90 },
    { x: lower - w, y: bottom + lower, r: lower, from: 180 },
    { x: w - lower, y: bottom + lower, r: lower, from: 270 },
  ];
  return corners.flatMap(({ x, y, r, from }) =>
    [0, 1, 2, 3, 4].map((i): Flat => {
      const a = ((from + i * 22.5) * Math.PI) / 180;
      return [x + r * Math.cos(a), y + r * Math.sin(a)];
    }),
  );
}

const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): Point[] =>
  [x0, x1].flatMap((x) => [y0, y1].flatMap((y) => [z0, z1].map((z): Point => [x, y, z])));

/* The back leans a little: the higher the point, the further behind. */
const lean = (y: number) => (y - 56) * 0.16;
const backPlate = rounded(26, 98, 55, 7, 5);
const backFront = backPlate.map(([x, y]): Point => [x, y, -19 - lean(y)]);
const backRear = backPlate.map(([x, y]): Point => [x, y, -28 - lean(y)]);
const seatPlate = rounded(26, 25, -22, 6, 5);
const seatTop = seatPlate.map(([x, z]): Point => [x, 55, z]);
const seatUnder = seatPlate.map(([x, z]): Point => [x, 43, z]);
const arms = [-31, 31].map((x) => ({
  x,
  panel: box(x - 2, x + 2, 45, 70, -20, 16),
  pad: box(x - 3, x + 3, 70, 74, -22, 19),
}));
const stem: Point[] = [...box(-1.5, 1.5, 43, 45, 17, 20), ...box(-1.5, 1.5, 19, 21, 33, 36)];
const plate = box(-17, 17, 17, 20, 29, 41);
const post = box(-2, 2, 9, 43, -2, 2);

export function drawChair(turn: number): Drawing {
  const a = (turn * Math.PI) / 180;
  const [sin, cos] = [Math.sin(a), Math.cos(a)];
  const depth = ([x, y, z]: Point) => (z * cos - x * sin) * FLAT + y * DOWN;
  const flat = ([x, y, z]: Point): Flat => [
    x * cos + z * sin,
    (z * cos - x * sin) * DOWN - y * FLAT,
  ];
  const solid = (points: Point[]) => path(outline(points.map(flat)));
  const facing = cos * FLAT > -0.16 * DOWN;

  const groups: { at: number; faces: Face[] }[] = [
    {
      at: depth([0, 60, -26]),
      faces: [
        { d: solid([...backFront, ...backRear]), tone: "dark" },
        { d: solid(facing ? backFront : backRear), tone: facing ? "seat" : "frame" },
      ],
    },
    {
      at: depth([0, 50, 2]),
      faces: [
        { d: solid([...seatTop, ...seatUnder]), tone: "dark" },
        { d: solid(seatTop), tone: "light" },
      ],
    },
    ...arms.map((arm) => ({
      at: depth([arm.x, 60, 0]),
      faces: [
        { d: solid(arm.panel), tone: "frame" as const },
        { d: solid(arm.pad), tone: "frameLight" as const },
      ],
    })),
    {
      at: depth([0, 28, 34]),
      faces: [
        { d: solid(stem), tone: "frame" },
        { d: solid(plate), tone: "frameLight" },
      ],
    },
  ];
  groups.sort((m, n) => m.at - n.at);

  const [hubX, hubY] = flat([0, 12, 0]);
  let legs = solid(post);
  let wheels = "";
  for (let i = 0; i < 5; i++) {
    const b = ((i * 72 + 18) * Math.PI) / 180;
    const [x, y] = flat([Math.cos(b) * 26, 8, Math.sin(b) * 26]);
    legs += `M${r1(hubX)} ${r1(hubY)}L${r1(x)} ${r1(y)}`;
    wheels += `M${r1(x - 3.6)} ${r1(y + 4)}a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0`;
  }
  return { legs, wheels, faces: groups.flatMap((g) => g.faces) };
}
