/*
 * The five shapes. Each one is a hole in the die: a few curved surfaces, given as functions of
 * u (round the hole) and z (along the dough, z = length is the end that comes out first).
 * One unit is the radius of the bronze die.
 */

export type ShapeId = "rigatoni" | "fusilli" | "radiatori" | "bucatini" | "orecchiette";
type Point = [number, number, number];
/** How little light gets there: 0 outside, 1 deep inside. */
type Shade = number | ((p: Point) => number);
type Surface = { nu: number; nv: number; at: (u: number, v: number) => Point; dark?: Shade };

export type Shape = {
  /** Length of a finished piece. */
  length: number;
  /** Radius of the hole and of the bronze insert round it. */
  hole: number;
  /** Which opening the shader cuts into the die. */
  opening: number;
  /** Turns the dough makes on its way out, in radians per unit. */
  twist: number;
  /** How far it hangs down. */
  droop: number;
  /** Dough speed, in units a second. */
  speed: number;
  holes: [number, number][];
  /** Round lumps that stand for the piece when it falls: distance along it, sideways offset. */
  lumps: { r: number; at: Point[] };
  surfaces: Surface[];
};

const TAU = Math.PI * 2;

const ring = (count: number, radius: number, from = 0): [number, number][] =>
  Array.from({ length: count }, (_, i) => {
    const a = from + (i / count) * TAU;
    return [Math.cos(a) * radius, Math.sin(a) * radius];
  });

const line = (count: number, length: number, r: number): Point[] =>
  Array.from({ length: count }, (_, i) => [0, 0, r + (i / (count - 1)) * (length - 2 * r)]);

/** A tube: outside, inside and the two cut ends. */
function tube(length: number, outer: (a: number) => number, inner: number, nu: number, nv: number) {
  const wall = (r: (a: number) => number, turn: number) => (u: number, v: number) => {
    const a = u * TAU * turn;
    return [Math.cos(a) * r(a), Math.sin(a) * r(a), v * length] as Point;
  };
  const end = (z: number, turn: number) => (u: number, v: number) => {
    const a = u * TAU * turn;
    const r = inner + (outer(a) - inner) * v;
    return [Math.cos(a) * r, Math.sin(a) * r, z] as Point;
  };
  return [
    { nu, nv, at: wall(outer, 1) },
    { nu: Math.min(nu, 28), nv, at: wall(() => inner, -1), dark: 1 },
    { nu, nv: 1, at: end(length, -1) },
    { nu, nv: 1, at: end(0, 1) },
  ];
}

/** Three thin curved blades round a core; the twist makes a screw of them. */
export const blades = (a: number) => 0.05 + 0.15 * Math.cos(a * 1.5) ** 8;
const bladeAt = (u: number, grow: number): [number, number] => {
  const a = u * TAU;
  const r = blades(a) * grow;
  const bent = a + r * 4.2;
  return [Math.cos(bent) * r, Math.sin(bent) * r];
};

const RADIATORI = 0.6;
const SLIT = 0.34;
/** Six fins, thin at the lip and a little wavy. */
const fin = (a: number, z: number) => {
  const t = z / RADIATORI + 0.012 * Math.sin(a * 5);
  const wave = 0.5 - 0.5 * Math.cos(t * TAU * 6);
  return 0.115 + (0.1 + 0.014 * Math.sin(a * 6 + 1)) * wave ** 1.7;
};
const openTurn = (u: number) => SLIT + u * (TAU - 2 * SLIT) - Math.PI / 2;

const EAR = 0.2;
const earAt = (u: number, v: number): Point => {
  // From the top of the dome over the lip and back inside to the thumb mark.
  const a = -u * TAU;
  const oval = 1 + 0.07 * Math.cos(2 * a) + 0.02 * Math.cos(3 * a + 1);
  let r: number;
  let z: number;
  if (v < 0.5) {
    const t = (v / 0.5) * 1.62;
    r = EAR * Math.sin(t);
    z = 0.05 + 0.13 * Math.cos(t);
  } else if (v < 0.64) {
    const t = ((v - 0.5) / 0.14) * Math.PI;
    r = EAR - 0.024 * (1 - Math.cos(t));
    z = 0.044 - 0.03 * Math.sin(t);
  } else {
    const t = ((v - 0.64) / 0.36) * (Math.PI / 2);
    r = (EAR - 0.048) * Math.cos(t);
    z = 0.044 + 0.085 * Math.sin(t);
  }
  return [Math.cos(a) * r * oval, (Math.sin(a) * r) / oval, z];
};

export const shapes: Record<ShapeId, Shape> = {
  rigatoni: {
    length: 0.8,
    hole: 0.2,
    opening: 0,
    twist: 0,
    droop: 0.32,
    speed: 0.85,
    holes: [[0, 0], ...ring(6, 0.6, 0.2)],
    lumps: { r: 0.19, at: line(4, 0.8, 0.17) },
    surfaces: tube(0.8, (a) => 0.196 + 0.0085 * Math.cos(a * 22), 0.147, 132, 9),
  },
  fusilli: {
    length: 0.95,
    hole: 0.2,
    opening: 1,
    twist: 11,
    droop: 0.35,
    speed: 0.95,
    holes: [[0, 0], ...ring(6, 0.6, 0.2)],
    lumps: { r: 0.15, at: line(5, 0.95, 0.12) },
    surfaces: [
      {
        nu: 72,
        nv: 46,
        dark: ([x, y]) => 0.95 - Math.hypot(x, y) * 5.2,
        at: (u, v) => [...bladeAt(u, 1), v * 0.95],
      },
      { nu: 72, nv: 1, at: (u, v) => [...bladeAt(-u, v), 0.95] },
      { nu: 72, nv: 1, at: (u, v) => [...bladeAt(u, v), 0] },
    ],
  },
  radiatori: {
    length: RADIATORI,
    hole: 0.215,
    opening: 2,
    twist: 0,
    droop: 0.3,
    speed: 0.62,
    holes: [[0, 0], ...ring(6, 0.62, 0.2)],
    lumps: { r: 0.18, at: line(3, RADIATORI, 0.15) },
    surfaces: [
      {
        nu: 44,
        nv: 48,
        dark: ([x, y]) => 1.5 - Math.hypot(x, y) * 8,
        at: (u, v) => {
          const [a, z] = [openTurn(u), v * RADIATORI];
          const r = fin(a, z);
          return [Math.cos(a) * r, Math.sin(a) * r, z];
        },
      },
      {
        nu: 20,
        nv: 6,
        dark: 1,
        at: (u, v) => {
          const a = openTurn(1 - u);
          return [Math.cos(a) * 0.07, Math.sin(a) * 0.07, v * RADIATORI];
        },
      },
      ...[0, 1].map((side) => ({
        nu: 2,
        nv: 48,
        at: (u: number, v: number): Point => {
          const [a, z] = [openTurn(side), v * RADIATORI];
          const r = 0.07 + (fin(a, z) - 0.07) * (side ? 1 - u : u);
          return [Math.cos(a) * r, Math.sin(a) * r, z];
        },
      })),
      ...[0, 1].map((side) => ({
        nu: 44,
        nv: 1,
        at: (u: number, v: number): Point => {
          const a = openTurn(side ? 1 - u : u);
          const r = 0.07 + (fin(a, side * RADIATORI) - 0.07) * v;
          return [Math.cos(a) * r, Math.sin(a) * r, side * RADIATORI];
        },
      })),
    ],
  },
  bucatini: {
    length: 2.7,
    hole: 0.058,
    opening: 0,
    twist: 0,
    droop: 0.62,
    speed: 2.1,
    holes: [[0, 0], ...ring(6, 0.35, 0.2), ...ring(12, 0.69, 0.05)],
    lumps: { r: 0.056, at: line(13, 2.7, 0.05) },
    surfaces: tube(2.7, () => 0.056, 0.022, 14, 44),
  },
  orecchiette: {
    length: 0.19,
    hole: 0.2,
    opening: 3,
    twist: 0,
    droop: 0.1,
    speed: 0.62,
    holes: [[0, 0], ...ring(6, 0.6, 0.2)],
    lumps: { r: 0.075, at: [[0, 0, 0.1], ...ring(6, 0.13).map(([x, y]): Point => [x, y, 0.06])] },
    surfaces: [{ nu: 40, nv: 34, at: earAt }],
  },
};

export const shapeIds = Object.keys(shapes) as ShapeId[];

/** Triangles for a list of surfaces: position, normal and how dark the place is (seven numbers). */
export function build(surfaces: Surface[]) {
  const data: number[] = [];
  const index: number[] = [];
  for (const { nu, nv, at, dark = 0 } of surfaces) {
    const first = data.length / 7;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const [u, v] = [i / nu, j / nv];
        const p = at(u, v);
        // The normal comes from a tiny step both ways, kept off the very ends.
        const e = 1e-3;
        const cu = [at(u - e, v), at(u + e, v)];
        const vv = Math.min(1 - 2 * e, Math.max(2 * e, v));
        const cv = [at(u, vv - e), at(u, vv + e)];
        const uu = [at(u - e, vv), at(u + e, vv)];
        const du = Math.hypot(...cu[1].map((c, k) => c - cu[0][k])) > 1e-6 ? cu : uu;
        const a = du[1].map((c, k) => c - du[0][k]);
        const b = cv[1].map((c, k) => c - cv[0][k]);
        const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        const l = Math.hypot(...n) || 1;
        const shade = typeof dark === "number" ? dark : Math.min(1, Math.max(0, dark(p)));
        data.push(...p, n[0] / l, n[1] / l, n[2] / l, shade);
        if (i < nu && j < nv) {
          const k = first + j * (nu + 1) + i;
          index.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1);
        }
      }
  }
  return { data: new Float32Array(data), index: new Uint16Array(index) };
}
