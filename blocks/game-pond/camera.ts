import { KERB, type Vec } from "./mesh";

/* The camera looks down on the pond and always fits the kerb into the box it is given. */

export type Box = { x: number; y: number; w: number; h: number };
export type Mat = Float32Array;

export type Camera = ReturnType<typeof makeCamera>;

export function makeCamera(box: Box, width: number, height: number) {
  /* A flatter box gets a flatter view: from 41 to 60 degrees. */
  const lean = Math.min(1, Math.max(0, (1.44 - box.w / box.h) / 0.3));
  const tilt = ((41 + lean * 19) * Math.PI) / 180;
  const far = 4.6;
  const s = Math.sin(tilt);
  const c = Math.cos(tilt);
  const eye: Vec = [0, far * s, far * c];
  /** World to the eye, before the division. */
  const see = (x: number, y: number, z: number): Vec => [
    x,
    (y - eye[1]) * c - (z - eye[2]) * s,
    -((y - eye[1]) * s + (z - eye[2]) * c),
  ];
  let [left, right, low, high] = [9, -9, 9, -9];
  const edge = KERB.mid + KERB.wide;
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const p = see(edge * Math.cos(a), KERB.y, edge * Math.sin(a));
    left = Math.min(left, p[0] / p[2]);
    right = Math.max(right, p[0] / p[2]);
    low = Math.min(low, p[1] / p[2]);
    high = Math.max(high, p[1] / p[2]);
  }
  const zoom = Math.min(box.w / (right - left), box.h / (high - low));
  const midX = box.x + box.w / 2;
  const midY = box.y + box.h / 2 + ((high + low) / 2) * zoom;

  const near = 1;
  const back = 9;
  const kx = (2 * zoom) / width;
  const ky = (2 * zoom) / height;
  const ox = (2 * midX) / width - 1;
  const oy = 1 - (2 * midY) / height;
  const za = (back + near) / (back - near);
  const zb = (-2 * back * near) / (back - near);
  /* Depth in front of the eye as a row over world x y z 1. */
  const w = [0, -s, -c, eye[1] * s + eye[2] * c];
  const up = [0, c, -s, -eye[1] * c + eye[2] * s];
  const rows = [
    [kx + ox * w[0], ox * w[1], ox * w[2], ox * w[3]],
    up.map((v, i) => ky * v + oy * w[i]),
    w.map((v, i) => za * v + (i === 3 ? zb : 0)),
    w,
  ];
  const matrix = new Float32Array(16);
  for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) matrix[q * 4 + r] = rows[r][q];

  return {
    /** Seen steeply, as on a phone. */
    steep: lean > 0.5,
    eye,
    zoom,
    width,
    height,
    matrix,
    project(p: Vec): Vec {
      const e = see(...p);
      return [midX + (e[0] / e[2]) * zoom, midY - (e[1] / e[2]) * zoom, e[2]];
    },
    /** The point at height `y` that lies under a pixel. */
    pick(px: number, py: number, y: number) {
      const X = (px - midX) / zoom;
      const Y = (midY - py) / zoom;
      const d: Vec = [X, Y * c - s, -Y * s - c];
      const t = (y - eye[1]) / d[1];
      return { x: d[0] * t, z: eye[2] + d[2] * t };
    },
  };
}

/** Turn by y, then x, then z, about a pivot; the pivot lands at `to`. */
export function place(to: Vec, turn: Vec, size = 1, pivot: Vec = [0, 0, 0]): Mat {
  const [cx, sx] = [Math.cos(turn[0]), Math.sin(turn[0])];
  const [cy, sy] = [Math.cos(turn[1]), Math.sin(turn[1])];
  const [cz, sz] = [Math.cos(turn[2]), Math.sin(turn[2])];
  /* X * Z * Y: first the heading, then roll and pitch as seen by the player. */
  const a = [cz * cy, -sz, cz * sy];
  const b = [cx * sz * cy + sx * sy, cx * cz, cx * sz * sy - sx * cy];
  const c = [sx * sz * cy - cx * sy, sx * cz, sx * sz * sy + cx * cy];
  const m = new Float32Array(16);
  [a, b, c].forEach((r, i) => {
    for (let q = 0; q < 3; q++) m[q * 4 + i] = r[q] * size;
    m[12 + i] = to[i] - size * (r[0] * pivot[0] + r[1] * pivot[1] + r[2] * pivot[2]);
  });
  m[15] = 1;
  return m;
}
