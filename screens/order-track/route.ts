type Point = { x: number; y: number };

/** The town is drawn straight, then turned a little so it looks like a real one. */
export const TILT = -13;
const TURN = (TILT * Math.PI) / 180;
export const turned = (x: number, y: number): Point => ({
  x: x * Math.cos(TURN) - y * Math.sin(TURN),
  y: x * Math.sin(TURN) + y * Math.cos(TURN),
});

/** Corners of the way from the shop to the door, on the streets of the drawing. */
const CORNERS: Point[] = [
  { x: 40, y: 330 },
  { x: 40, y: 220 },
  { x: 160, y: 220 },
  { x: 160, y: 100 },
  { x: 280, y: 100 },
  { x: 280, y: 0 },
];
const ROUND = 26;

/** Straight lines with rounded corners, as many short steps. */
function steps(): Point[] {
  const points: Point[] = [CORNERS[0]];
  for (let i = 1; i < CORNERS.length - 1; i++) {
    const [a, b, c] = [CORNERS[i - 1], CORNERS[i], CORNERS[i + 1]];
    const toward = (to: Point): Point => {
      const far = Math.hypot(to.x - b.x, to.y - b.y);
      return { x: b.x + ((to.x - b.x) / far) * ROUND, y: b.y + ((to.y - b.y) / far) * ROUND };
    };
    const [from, to] = [toward(a), toward(c)];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      points.push({
        x: (1 - t) ** 2 * from.x + 2 * t * (1 - t) * b.x + t ** 2 * to.x,
        y: (1 - t) ** 2 * from.y + 2 * t * (1 - t) * b.y + t ** 2 * to.y,
      });
    }
  }
  points.push(CORNERS[CORNERS.length - 1]);
  return points.map(({ x, y }) => turned(x, y));
}

const points = steps();
const far = [0];
for (let i = 1; i < points.length; i++) {
  far.push(far[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
}
const length = far[far.length - 1];

/** The way as the map needs it: where you are (`xs`, `ys`) at each part (`parts`) of the ride. */
export const ROUTE = {
  length,
  parts: far.map((one) => one / length),
  xs: points.map((point) => point.x),
  ys: points.map((point) => point.y),
  path: points.map(({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(""),
};

const [left, right] = [Math.min(...ROUTE.xs), Math.max(...ROUTE.xs)];
const [top, bottom] = [Math.min(...ROUTE.ys), Math.max(...ROUTE.ys)];
export const BOX = { left, top, width: right - left, height: bottom - top };
