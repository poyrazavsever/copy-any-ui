import { BALL, type Body, LANE, MID, outline, SPOTS, START, TALL } from "./physics";

/*
 * How the hall becomes a picture. The eye looks straight down the lane without tipping, so uprights
 * stay upright. One unit of the picture is a centimetre at the king pin. The drawn still and the
 * WebGL scene share this, so they lie exactly on top of each other.
 */
export type Eye = { x: number; y: number; z: number; f: number; cx: number; cy: number };
export const HOME: Eye = { x: 0, y: 2.2, z: 13, f: 1300, cx: 0, cy: 0 };

export const see = (e: Eye, x: number, y: number, z: number) => {
  const k = e.f / Math.max(0.2, e.z - z);
  return { x: e.cx + (x - e.x) * k, y: e.cy + (e.y - y) * k, k };
};
/** The point of the lane under a point of the picture. */
export const laneAt = (e: Eye, px: number, py: number) => {
  const far = (e.f * e.y) / Math.max(1, py - e.cy);
  return { x: e.x + ((px - e.cx) * far) / e.f, z: e.z - far };
};

/** The ball has to be let go before this line. */
export const FOUL = 3.3;

const n = (v: number) => Math.round(v * 10) / 10;
const quad = (e: Eye, points: number[][]) =>
  `M${points
    .map(([x, y, z]) => see(e, x, y, z))
    .map((p) => `${n(p.x)} ${n(p.y)}`)
    .join("L")}Z`;

/** The parts of the hall that never move: the lane lies on the floor like a long low table. */
export function hall(e: Eye) {
  const { half, back, gutter, sink, wall } = LANE;
  const near = 8;
  const edge = half + gutter;
  const flat = (a: number, b: number, y: number, z0 = near, z1 = back) =>
    quad(e, [
      [a, y, z0],
      [a, y, z1],
      [b, y, z1],
      [b, y, z0],
    ]);
  return {
    floor: flat(-14, 14, sink, near, wall),
    pit: flat(-edge, edge, sink, back, wall),
    lane: flat(-half, half, 0),
    foul: flat(-half, half, 0, FOUL, FOUL - 0.035),
    boards: Array.from({ length: 11 }, (_, i) => {
      const x = -half + ((i + 1) / 12) * 2 * half;
      const [a, b] = [see(e, x, 0, near), see(e, x, 0, back)];
      return `M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}`;
    }).join(""),
  };
}

const lathe = outline(3);
const BAND = [0.236, 0.274];

/** A pin as outlines: the body, its band, and round ends for when it points towards us. */
export function pinShape(e: Eye, b: Pick<Body, "p" | "r">) {
  const axis = [b.r[1], b.r[4], b.r[7]];
  const at = (h: number) =>
    see(
      e,
      b.p[0] + axis[0] * (h - MID),
      b.p[1] + axis[1] * (h - MID),
      b.p[2] + axis[2] * (h - MID),
    );
  const [foot, top] = [at(0), at(TALL)];
  const len = Math.hypot(top.x - foot.x, top.y - foot.y) || 1;
  const [ax, ay] = [(top.x - foot.x) / len, (top.y - foot.y) / len];
  const side = (list: [number, number][]) => {
    const l: string[] = [];
    const r: string[] = [];
    for (const [h, w] of list) {
      const c = at(h);
      l.push(`${n(c.x - ay * w * c.k)} ${n(c.y + ax * w * c.k)}`);
      r.unshift(`${n(c.x + ay * w * c.k)} ${n(c.y - ax * w * c.k)}`);
    }
    return `M${[...l, ...r].join("L")}Z`;
  };
  const [belly, head] = [at(0.16), at(0.405)];
  const round = (c: { x: number; y: number; k: number }, r: number) => {
    const w = n(r * c.k);
    return `M${n(c.x - w)} ${n(c.y)}a${w} ${w} 0 1 0 ${2 * w} 0a${w} ${w} 0 1 0 ${-2 * w} 0Z`;
  };
  const short = len < TALL * belly.k * 0.8;
  return {
    body: side(lathe) + (short ? round(belly, 0.066) + round(head, 0.04) : ""),
    band: side([
      [BAND[0], 0.0512],
      [0.255, 0.0435],
      [BAND[1], 0.0368],
    ]),
    /** Drawn from back to front. */
    depth: b.p[2],
    shade: shadow(e, b),
  };
}
function shadow(e: Eye, b: Pick<Body, "p" | "r">) {
  const c = see(e, b.p[0] + 0.05, 0, b.p[2] - 0.02);
  const lying = 1 - Math.abs(b.r[4]);
  return {
    x: n(c.x),
    y: n(c.y),
    rx: n((0.075 + lying * 0.14) * c.k),
    ry: n(0.022 * c.k + lying * 2),
  };
}
export function ballShape(e: Eye, p: ArrayLike<number>) {
  const c = see(e, p[0], p[1], p[2]);
  const g = see(e, p[0] + 0.05, p[1] - BALL, p[2]);
  return { x: n(c.x), y: n(c.y), r: n(BALL * c.k), gx: n(g.x), gy: n(g.y) };
}

export const opening = {
  pins: SPOTS.map(([x, z]) => ({
    p: [x, MID, z] as [number, number, number],
    r: [1, 0, 0, 0, 1, 0, 0, 0, 1],
  })),
  ball: [0, BALL, START],
};
