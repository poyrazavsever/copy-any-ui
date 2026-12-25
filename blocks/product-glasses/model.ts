/** The glasses, built from a few swept shapes. One unit is about one centimetre. */
type P3 = [number, number, number];
export type Mesh = { points: Float32Array; index: Uint16Array };

const TAU = Math.PI * 2;
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: P3, b: P3): P3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: P3): P3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const power = (v: number, n: number) => Math.sign(v) * Math.abs(v) ** n;

/** Half of the distance between the lenses, and half the size of one lens. */
export const EYE = { x: 3.28, w: 2.62, h: 2.24 };

/** The edge of the right lens, `t` from 0 to 1, grown by `by`. A square that was rounded by hand. */
export function edge(t: number, by = 0): [number, number] {
  const a = t * TAU;
  const x = power(Math.cos(a), 0.74) * (EYE.w + by);
  const y = power(Math.sin(a), 0.78) * (EYE.h + by);
  // Narrower towards the cheek, lifted at the temple.
  return [x * (1 + 0.075 * (y / EYE.h)) + 0.1 * (y / EYE.h), y + 0.13 * (x / EYE.w)];
}

/** The front is bent around the face. */
const bend = ([x, y, z]: P3): P3 => [x, y, z - 0.03 * x * x];

/** A grid of points over u and v, with smooth normals. */
function surface(f: (u: number, v: number) => P3, nu: number, nv: number): Mesh {
  const points = new Float32Array((nu + 1) * (nv + 1) * 6);
  const index = new Uint16Array(nu * nv * 6);
  const e = 0.002;
  let [k, n] = [0, 0];
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++) {
      const [u, v] = [i / nu, j / nv];
      const along = sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v));
      const around = sub(f(u, v + e), f(u, v - e));
      points.set(f(u, v), k);
      points.set(unit(cross(along, around)), k + 3);
      k += 6;
      if (i < nu && j < nv) {
        const a = i * (nv + 1) + j;
        index.set([a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1], n);
        n += 6;
      }
    }
  return { points, index };
}

/** A smooth way through a few points. */
function curve(points: P3[]) {
  return (t: number): P3 => {
    const s = Math.min(0.99999, Math.max(0, t)) * (points.length - 1);
    const i = Math.floor(s);
    const f = s - i;
    const at = (k: number) => points[Math.min(points.length - 1, Math.max(0, i + k))];
    const [a, b, c, d] = [at(-1), at(0), at(1), at(2)];
    return [0, 1, 2].map(
      (k) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * f +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f),
    ) as P3;
  };
}

function rim(side: number): Mesh {
  return surface(
    (u, v) => {
      const t = side > 0 ? u : 1 - u;
      const [cx, cy] = [edge(t), edge(t + 0.001)];
      const along = unit([cy[0] - cx[0], cy[1] - cx[1], 0]);
      const out = [along[1], -along[0]];
      const a = v * TAU;
      // Heavier above and at the temple, lighter below.
      const heavy = 0.21 + 0.075 * (cx[1] / EYE.h) + 0.05 * Math.max(0, cx[0] / EYE.w);
      const across = (power(Math.cos(a), 0.7) + 0.78) * heavy;
      const deep = power(Math.sin(a), 0.8) * 0.3;
      return bend([side * (EYE.x + cx[0] + out[0] * across), cx[1] + out[1] * across, deep]);
    },
    120,
    26,
  );
}

function bridge(): Mesh {
  return surface(
    (u, v) => {
      const x = (u - 0.5) * 1.04;
      const a = v * TAU;
      const rise = 0.26 * Math.cos((x / 0.52) * 1.4);
      const tall = 0.19 + 0.3 * x * x;
      return bend([
        x,
        0.62 + rise + power(Math.sin(a), 0.6) * tall,
        0.02 + power(Math.cos(a), 0.75) * 0.27,
      ]);
    },
    24,
    24,
  );
}

function temple(side: number): Mesh {
  const way = curve([
    [6.14, 1.02, -1.1],
    [6.48, 1.04, -1.28],
    [6.74, 1.05, -1.72],
    [6.86, 1.05, -2.8],
    [6.86, 1.03, -5.4],
    [6.78, 1.0, -8],
    [6.68, 0.86, -10.2],
    [6.56, 0.22, -11.7],
    [6.42, -0.95, -12.9],
    [6.36, -1.7, -13.5],
  ]);
  return surface(
    (u, v) => {
      // The last bit closes the tip like the end of a finger.
      const end = Math.min(1, (1 - u) / 0.035);
      const cap = Math.sqrt(Math.max(0, 1 - (1 - end) ** 2));
      const p = way(u);
      const q = way(Math.min(1, u + 0.004));
      const o = way(Math.max(0, u - 0.004));
      const along = unit(sub(q, o));
      const flat = unit(cross([0, 1, 0], along));
      const up = unit(cross(along, flat));
      const a = v * TAU;
      const tall =
        (0.5 - 0.17 * Math.min(1, u / 0.5) + 0.13 * Math.max(0, (u - 0.66) / 0.34)) * cap;
      const thick = 0.17 * cap;
      const [s, t] = [power(Math.cos(a), 0.75) * thick, power(Math.sin(a), 0.7) * tall];
      return [
        side * (p[0] + flat[0] * s + up[0] * t),
        p[1] + flat[1] * s + up[1] * t,
        p[2] + flat[2] * s + up[2] * t,
      ];
    },
    84,
    20,
  );
}

/** The small steel pin that holds the hinge. */
function pin(side: number): Mesh {
  return surface(
    (u, v) => {
      const [a, b] = [u * Math.PI * 0.5, v * TAU];
      const r = Math.sin(a) * 0.1;
      return bend([
        side * (6.16 + Math.cos(b) * r * 1.9),
        1.2 + Math.sin(b) * r,
        0.3 + Math.cos(a) * 0.05,
      ]);
    },
    6,
    18,
  );
}

function lens(side: number): Mesh {
  return surface(
    (u, v) => {
      const [x, y] = edge(v, 0.03);
      return bend([side * (EYE.x + x * u), y * u, 0.06 + 0.2 * (1 - u * u)]);
    },
    14,
    96,
  );
}

function join(parts: Mesh[]): Mesh {
  const points = new Float32Array(parts.reduce((n, p) => n + p.points.length, 0));
  const index = new Uint16Array(parts.reduce((n, p) => n + p.index.length, 0));
  let [k, n] = [0, 0];
  for (const p of parts) {
    points.set(p.points, k);
    index.set(
      p.index.map((i) => i + k / 6),
      n,
    );
    k += p.points.length;
    n += p.index.length;
  }
  return { points, index };
}

export const build = () => ({
  frame: join([rim(1), rim(-1), bridge(), temple(1), temple(-1)]),
  steel: join([pin(1), pin(-1)]),
  lens: join([lens(1), lens(-1)]),
});

/** The front as flat paths, for browsers without WebGL. */
export function outline(side: number, by: number) {
  const at = Array.from({ length: 60 }, (_, i) => edge(i / 60, by));
  return `M${at.map(([x, y]) => `${(side * (EYE.x + x)).toFixed(2)} ${(-y).toFixed(2)}`).join("L")}Z`;
}
