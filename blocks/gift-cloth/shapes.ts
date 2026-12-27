/*
 * The three presents as solids: how far a point is outside, and which way is out. One unit is about
 * eight centimetres. The cloth is folded round these, and the same outlines are used to draw them.
 */

export type ShapeId = "box" | "bottle" | "bowl";

export type Shape = {
  id: ShapeId;
  /** Half the width where the cloth turns upwards, and the height where it turns inwards. */
  half: number;
  high: number;
  /** Where the knot sits. */
  knot: number;
  /** How far the front and back corners are laid over, in turns of pi. */
  over: number;
  /** Outline from the bottom to the top as radius and height, for turned things. */
  outline?: [number, number][];
  /** Rounding of the edges. */
  round: number;
};

export const shapes: Record<ShapeId, Shape> = {
  box: { id: "box", half: 1.08, high: 1.12, knot: 1.36, over: 1.0, round: 0.07 },
  bottle: {
    id: "bottle",
    half: 0.56,
    high: 2.5,
    knot: 2.72,
    over: 1.32,
    round: 0.06,
    outline: [
      [0, 0.06],
      [0.5, 0.06],
      [0.5, 1.35],
      [0.44, 1.56],
      [0.24, 1.82],
      [0.17, 2.0],
      [0.17, 2.44],
      [0, 2.44],
    ],
  },
  bowl: {
    id: "bowl",
    half: 1.0,
    high: 1.05,
    knot: 1.32,
    over: 1.0,
    round: 0.08,
    outline: [
      [0, 0.08],
      [0.5, 0.08],
      [0.56, 0.2],
      [0.92, 0.46],
      [1.1, 0.78],
      [1.13, 0.96],
      [0, 0.99],
    ],
  },
};

/** Distance from the point (r, y) to a closed outline, negative inside. */
function outline(points: [number, number][], r: number, y: number) {
  let best = Number.POSITIVE_INFINITY;
  let inside = false;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[i + 1];
    const [ex, ey] = [bx - ax, by - ay];
    const [wx, wy] = [r - ax, y - ay];
    const t = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    const [dx, dy] = [wx - ex * t, wy - ey * t];
    best = Math.min(best, dx * dx + dy * dy);
    if (ay > y !== by > y && r < ax + ((y - ay) / (by - ay)) * ex) inside = !inside;
  }
  return inside ? -Math.sqrt(best) : Math.sqrt(best);
}

/** The way out at the point last asked for. */
export const way = [0, 1, 0];

/** How far (x, y, z) is from the solid; `way` then holds the direction. Far away it only guesses. */
export function distance(s: Shape, x: number, y: number, z: number): number {
  if (!s.outline) {
    const [a, h] = [s.half - s.round, s.high / 2 - s.round];
    const up = y - s.high / 2;
    const [qx, qy, qz] = [Math.abs(x) - a, Math.abs(up) - h, Math.abs(z) - a];
    const [ox, oy, oz] = [Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)];
    const far = Math.hypot(ox, oy, oz);
    way.fill(0);
    if (far > 1e-6) {
      way[0] = (Math.sign(x) * ox) / far;
      way[1] = (Math.sign(up) * oy) / far;
      way[2] = (Math.sign(z) * oz) / far;
      return far - s.round;
    }
    const axis = qy >= qx && qy >= qz ? 1 : qx >= qz ? 0 : 2;
    way[axis] = Math.sign([x, up, z][axis]) || 1;
    return Math.max(qx, qy, qz) - s.round;
  }
  const r = Math.hypot(x, z);
  const d = outline(s.outline, r, y);
  const e = 0.004;
  const gr = outline(s.outline, r + e, y) - d;
  const gy = outline(s.outline, r, y + e) - d;
  const g = Math.hypot(gr, gy) || 1;
  way[0] = r > 1e-5 ? ((gr / g) * x) / r : 0;
  way[1] = gy / g;
  way[2] = r > 1e-5 ? ((gr / g) * z) / r : 0;
  return d - s.round;
}
