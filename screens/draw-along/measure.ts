import { arc, gap, lengthOf, type Point, settle, toPath } from "./line";

export type Shape = "circle" | "oval" | "square";
export type Result = {
  /** 100 is a true shape. Null when the line can't be measured. */
  score: number | null;
  says: string;
  /** The true shape closest to yours, and the part of your line furthest from it. */
  truth: string;
  off: string;
  middle: Point;
  /** From the middle to the nearest side. */
  room: number;
};

const SIDES = [
  "right",
  "lower right",
  "bottom",
  "lower left",
  "left",
  "upper left",
  "top",
  "upper right",
];

/** Size, middle and lean of the area inside a line. */
function area(line: Point[]) {
  let [size, x, y, xx, yy, xy] = [0, 0, 0, 0, 0, 0];
  line.forEach((a, i) => {
    const b = line[(i + 1) % line.length];
    const cross = a[0] * b[1] - b[0] * a[1];
    size += cross / 2;
    x += ((a[0] + b[0]) * cross) / 6;
    y += ((a[1] + b[1]) * cross) / 6;
    xx += ((a[0] ** 2 + a[0] * b[0] + b[0] ** 2) * cross) / 12;
    yy += ((a[1] ** 2 + a[1] * b[1] + b[1] ** 2) * cross) / 12;
    xy += ((2 * a[0] * a[1] + a[0] * b[1] + b[0] * a[1] + 2 * b[0] * b[1]) * cross) / 24;
  });
  const middle: Point = [x / size, y / size];
  const [u, v, w] = [
    xx / size - middle[0] ** 2,
    yy / size - middle[1] ** 2,
    xy / size - middle[0] * middle[1],
  ];
  const spread = Math.hypot((u - v) / 2, w);
  return {
    size: Math.abs(size),
    middle,
    lean: Math.atan2(2 * w, u - v) / 2,
    long: 2 * Math.sqrt(Math.max((u + v) / 2 + spread, 0)),
    short: 2 * Math.sqrt(Math.max((u + v) / 2 - spread, 0)),
  };
}

const turned = ([x, y]: Point, by: number): Point => [
  x * Math.cos(by) - y * Math.sin(by),
  x * Math.sin(by) + y * Math.cos(by),
];

/** So close counts as true: a fingertip can't do better. */
const CLOSE = 0.006;
const mean = (list: number[]) => list.reduce((sum, n) => sum + Math.abs(n), 0) / list.length;

/** Lays the closest true shape over a drawn one and says how far apart they are. */
export function measure(shape: Shape, drawn: Point[]): Result {
  const line = settle(drawn, 1);
  const { size, middle, lean, long, short } = area(line);
  const refuse = (says: string): Result => ({
    score: null,
    says,
    truth: "",
    off: "",
    middle,
    room: 0,
  });
  const around = lengthOf(line);
  if (around < 160) return refuse("Too small to measure. Go bigger.");
  const open = gap(line[0], line[line.length - 1]);
  if (open > around * 0.12) return refuse("Still open. End where you began.");
  if (size < 1500) return refuse("No inside to measure. Go round.");

  const [a, b] =
    shape === "oval" ? [long, short] : [Math.sqrt(size / Math.PI), Math.sqrt(size / Math.PI)];
  const half = Math.sqrt(size) / 2;
  const from = line.map<Point>(([x, y]) => [x - middle[0], y - middle[1]]);
  /** How far each point is outside (+) or inside (-), as a part of the shape's size. */
  const apart = (by: number) =>
    from.map((point) => {
      const [x, y] = turned(point, -by);
      return shape === "square"
        ? Math.max(Math.abs(x), Math.abs(y)) / half - 1
        : Math.hypot(x / a, y / b) - 1;
    });

  // A square may stand a little crooked: take the lean that fits it best.
  let by = shape === "oval" ? lean : 0;
  if (shape === "square") {
    const leans = Array.from({ length: 90 }, (_, i) => ((i - 45) * Math.PI) / 180);
    by = leans.reduce((best, next) => (mean(apart(next)) < mean(apart(best)) ? next : best), 0);
  }
  const length = shape === "square" ? half * 8 : Math.PI * (a + b);
  if (around > length * 1.4) return refuse("That went round more than once.");
  if (shape === "oval" && short / long > 0.9) return refuse("That is a circle. Make it longer.");

  const off = apart(by);
  const missed = off.map((n) => Math.max(Math.abs(n) - CLOSE, 0));
  const most = off.reduce((best, n, i) => (Math.abs(n) > Math.abs(off[best]) ? i : best), 0);
  // Nothing to point at: every part is within a fingertip of the true shape.
  const calm = Math.abs(off[most]) < 0.03;
  const same = (i: number) =>
    off[i] * off[most] > 0 && Math.abs(off[i]) > Math.abs(off[most]) * 0.55;
  let [first, last] = [most, most];
  while (first > 0 && same(first - 1)) first--;
  while (last < line.length - 1 && same(last + 1)) last++;

  const turn = Math.atan2(from[most][1], from[most][0]) / (Math.PI / 4);
  const side = SIDES[(Math.round(turn) + 8) % 8];
  const truth =
    shape === "square"
      ? [
          [-half, -half],
          [half, -half],
          [half, half],
          [-half, half],
        ]
          .map(([x, y]) => turned([x, y], by))
          .map(
            ([x, y], i) =>
              `${i ? "L" : "M"}${(x + middle[0]).toFixed(1)} ${(y + middle[1]).toFixed(1)}`,
          )
          .concat("Z")
          .join("")
      : toPath(
          arc(0, 0, a, b)
            .map((point) => turned(point, by))
            .map(([x, y]) => [x + middle[0], y + middle[1]]),
        );
  return {
    score: Math.max(0, Math.round(100 - 1000 * mean(missed) - (100 * open) / around)),
    says: calm
      ? "No side stands out."
      : `It ${off[most] > 0 ? "bulges" : "dips"} most at the ${side}.`,
    truth,
    off: calm ? "" : toPath(line.slice(first, last + 1)),
    middle,
    room: shape === "square" ? half : b,
  };
}
