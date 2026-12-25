/*
 * The ribbon as a shape: a closed loop around the middle of the room. It climbs towards the viewer's
 * right, runs home high at the back and turns once around itself on the way.
 */

const HALF_X = 2.5;
const HALF_Z = 1.75;
const TALL = 1.02;
const EYE = 4.75;
const SKEW = -0.4;
/** Where on the loop the front picture sits (0 is nearest to the viewer). */
const FRONT = -0.14;

export const STEPS = 420;

export type Pose = {
  /** Extra wringing from speed, and a slow sway. */
  wring: number;
  sway: number;
  yaw: number;
  pitch: number;
  /** How much of the loop is unrolled, 0 to 1. */
  open: number;
};

const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * t * (t * (6 * t - 15) + 10);
};
const at = (a: number): [number, number, number] => [
  HALF_X * Math.sin(a),
  -SKEW * Math.sin(a) * Math.cos(a) + 0.42 * (1 - Math.cos(a)) - 0.36,
  HALF_Z * Math.cos(a),
];

/** Angles at even distances, so that all pictures are equally wide. Starts at the back. */
const angles = new Float32Array(STEPS + 1);
let long = 0;
{
  const fine = 6000;
  const run = new Float32Array(fine + 1);
  let [px, py, pz] = at(-Math.PI);
  for (let i = 1; i <= fine; i++) {
    const [x, y, z] = at(-Math.PI + (i / fine) * Math.PI * 2);
    long += Math.hypot(x - px, y - py, z - pz);
    run[i] = long;
    [px, py, pz] = [x, y, z];
  }
  let k = 0;
  for (let i = 0; i <= STEPS; i++) {
    const goal = (i / STEPS) * long;
    while (k < fine && run[k] < goal) k++;
    angles[i] = -Math.PI + (k / fine) * Math.PI * 2;
  }
}

/** Share of the loop, from the back, at which the front picture has its middle. */
export const frontShare = angles.findIndex((a) => a >= FRONT) / STEPS;
/** A picture is as wide as its slot; this is its height, seen as a share of the width. */
export const shape = (slots: number) => TALL / (long / slots);
export const frontWidth = (slots: number) => long / slots / (EYE - HALF_Z);

/**
 * Fills `out` with two points per step, eight numbers each:
 * position (in units of the eye distance: x, y, depth), normal, place along the loop, side.
 */
export function bend(out: Float32Array, p: Pose) {
  const [cy, sy, cp, sp] = [Math.cos(p.yaw), Math.sin(p.yaw), Math.cos(p.pitch), Math.sin(p.pitch)];
  const turn = (x: number, y: number, z: number): [number, number, number] => {
    const x1 = x * cy + z * sy;
    const z1 = z * cy - x * sy;
    return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
  };
  let k = 0;
  for (let i = 0; i <= STEPS; i++) {
    const a = angles[i];
    const c = at(a);
    const n = at(a + 0.004);
    const b = at(a - 0.004);
    let [tx, ty, tz] = [n[0] - b[0], n[1] - b[1], n[2] - b[2]];
    const tl = Math.hypot(tx, ty, tz);
    tx /= tl;
    ty /= tl;
    tz /= tl;
    // Up, made square to the direction of travel, and the normal that goes with it.
    let [ux, uy, uz] = [-ty * tx, 1 - ty * ty, -ty * tz];
    const ul = Math.hypot(ux, uy, uz);
    ux /= ul;
    uy /= ul;
    uz /= ul;
    const [nx, ny, nz] = [ty * uz - tz * uy, tz * ux - tx * uz, tx * uy - ty * ux];
    const roll =
      Math.PI * 2 * smooth(1.7, 4.3, a < 0 ? a + Math.PI * 2 : a) +
      p.wring * Math.sin(a * 1 + 0.5) +
      0.07 * Math.sin(a * 2 + p.sway) -
      0.06;
    const [cr, sr] = [Math.cos(roll), Math.sin(roll)];
    const [wx, wy, wz] = [ux * cr + nx * sr, uy * cr + ny * sr, uz * cr + nz * sr];
    const normal = turn(nx * cr - ux * sr, ny * cr - uy * sr, nz * cr - uz * sr);
    const grown = smooth(0, 0.16, p.open * 1.16 - Math.abs(i / STEPS - frontShare) * 2 * 0.84);
    for (const side of [1, -1]) {
      const h = (side * TALL * grown) / 2;
      const [x, y, z] = turn(c[0] + wx * h, c[1] + wy * h, c[2] + wz * h);
      out[k++] = x;
      out[k++] = y;
      out[k++] = EYE - z;
      out[k++] = normal[0];
      out[k++] = normal[1];
      out[k++] = normal[2];
      out[k++] = i / STEPS;
      out[k++] = side;
    }
  }
}
