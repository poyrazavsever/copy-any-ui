import { ROAD_MILES, STOPS } from "./shop";

/** The coast road as plain numbers, so stops, light and rider agree on server and client. */
type Point = [number, number];
type Curve = [Point, Point, Point];

export type Place = { x: number; y: number; right: boolean };
export type Side = "below" | "right" | "left";

export type Road = {
  d: string;
  /** Height and top edge of the drawing the road belongs to. */
  view: { y: number; w: number; h: number };
  length: number;
  /** Where you are after a share (0 to 1) of the road. */
  at: (share: number) => Place;
  stops: { x: number; y: number; side: Side }[];
};

const STEPS = 48;
const round = (n: number) => Math.round(n * 100) / 100;

function road(view: Road["view"], start: Point, curves: Curve[], sides: Side[]): Road {
  const dots: { x: number; y: number; run: number }[] = [{ x: start[0], y: start[1], run: 0 }];
  let from = start;
  for (const [a, b, to] of curves) {
    for (let i = 1; i <= STEPS; i++) {
      const t = i / STEPS;
      const u = 1 - t;
      const mix = (k: 0 | 1) =>
        u * u * u * from[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t * t * t * to[k];
      const last = dots[dots.length - 1];
      const x = mix(0);
      const y = mix(1);
      dots.push({ x, y, run: last.run + Math.hypot(x - last.x, y - last.y) });
    }
    from = to;
  }
  const length = dots[dots.length - 1].run;
  const at = (share: number): Place => {
    const run = Math.min(Math.max(share, 0), 1) * length;
    let i = 1;
    while (i < dots.length - 1 && dots[i].run < run) i++;
    const p = dots[i - 1];
    const q = dots[i];
    const t = (run - p.run) / (q.run - p.run);
    return {
      x: round(p.x + (q.x - p.x) * t),
      y: round(p.y + (q.y - p.y) * t),
      right: q.x >= p.x,
    };
  };
  return {
    d: `M${start.join(" ")}${curves.map((c) => `C${c.map((p) => p.join(" ")).join(" ")}`).join("")}`,
    view,
    length,
    at,
    stops: STOPS.map((stop, i) => {
      const { x, y } = at(stop.miles / ROAD_MILES);
      return { x, y, side: sides[i] };
    }),
  };
}

export const WIDE = road(
  { y: 60, w: 1440, h: 600 },
  [140, 588],
  [
    [
      [330, 560],
      [480, 622],
      [680, 604],
    ],
    [
      [860, 588],
      [960, 604],
      [1080, 590],
    ],
    [
      [1230, 572],
      [1296, 500],
      [1262, 425],
    ],
    [
      [1236, 368],
      [1150, 346],
      [1062, 352],
    ],
  ],
  ["below", "below", "below", "below", "right", "below"],
);

export const TALL = road(
  { y: 0, w: 390, h: 490 },
  [50, 420],
  [
    [
      [130, 408],
      [190, 432],
      [270, 420],
    ],
    [
      [335, 410],
      [354, 370],
      [343, 310],
    ],
    [
      [332, 250],
      [348, 215],
      [326, 180],
    ],
    [
      [310, 154],
      [285, 146],
      [252, 148],
    ],
  ],
  ["below", "below", "below", "left", "left", "below"],
);
