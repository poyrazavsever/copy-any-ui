export type Spot = [number, number];

export type Route = {
  d: string;
  length: number;
  /** Points along the way: how far from the start (0 to 1), where, and which way the car looks. */
  at: number[];
  x: number[];
  y: number[];
  turn: number[];
};

const CORNER = 20;
const STEPS = 8;

/** Turns corners into a smooth way a car can follow. */
export function makeRoute(corners: Spot[]): Route {
  const points: Spot[] = [];
  corners.forEach((corner, index) => {
    const [before, after] = [corners[index - 1], corners[index + 1]];
    if (!before || !after) {
      points.push(corner);
      return;
    }
    const from = toward(corner, before);
    const to = toward(corner, after);
    for (let step = 0; step <= STEPS; step++) {
      const t = step / STEPS;
      const bend = (axis: 0 | 1) =>
        (1 - t) ** 2 * from[axis] + 2 * t * (1 - t) * corner[axis] + t ** 2 * to[axis];
      points.push([bend(0), bend(1)]);
    }
  });

  const far = [0];
  const turn: number[] = [];
  points.forEach((point, index) => {
    const next = points[index + 1];
    if (!next) return;
    far.push((far[index] ?? 0) + Math.hypot(next[0] - point[0], next[1] - point[1]));
    // 0 looks up. Kept close to the last angle, so the car never spins the long way round.
    let angle = (Math.atan2(next[0] - point[0], point[1] - next[1]) * 180) / Math.PI;
    const last = turn[index - 1] ?? angle;
    while (angle - last > 180) angle -= 360;
    while (angle - last < -180) angle += 360;
    turn.push(angle);
  });
  turn.push(turn[turn.length - 1] ?? 0);

  const length = far[far.length - 1] ?? 1;
  return {
    // Written from the end to the start: the part already driven can be cut off its tail.
    d: [...points]
      .reverse()
      .map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
      .join(""),
    length,
    at: far.map((one) => one / length),
    x: points.map((point) => point[0]),
    y: points.map((point) => point[1]),
    turn,
  };
}

function toward(from: Spot, to: Spot): Spot {
  const part = Math.min(0.5, CORNER / Math.hypot(to[0] - from[0], to[1] - from[1]));
  return [from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part];
}

type Room = { width: number; height: number; top: number; side: number; bottom: number };

/** Scale and shift that put the whole way into the free part of the map. */
export function fit(route: Route, room: Room) {
  const [left, right] = [Math.min(...route.x), Math.max(...route.x)];
  const [high, low] = [Math.min(...route.y), Math.max(...route.y)];
  const wide = room.width - room.side * 2;
  const tall = room.height - room.top - room.bottom;
  const scale = Math.min(wide / (right - left), tall / (low - high), 1.5);
  return {
    scale,
    x: room.side + (wide - (right - left) * scale) / 2 - left * scale,
    y: room.top + (tall - (low - high) * scale) / 2 - high * scale,
  };
}
