/* Every shape in the pond is a bent grid of points. Up is y, the bow of a boat looks along x. */

export type Vec = [number, number, number];
/** x y z, normal x y z, paint. Paint is an index into the palette. */
export const STRIDE = 7;
export type Mesh = { data: Float32Array; index: Uint16Array };

export const paint = { tint: 0, white: 1, wood: 2, dark: 3, steel: 4, accent: 5 } as const;

type Shape = (u: number, v: number) => Vec;
type Coat = number | ((u: number, v: number) => number);

const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const unit = (a: Vec): Vec => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** A grid of `nu` by `nv` faces laid over a shape. Colour changes fall on the lines of the grid. */
export function grid(nu: number, nv: number, at: Shape, coat: Coat): Mesh {
  const data: number[] = [];
  const index: number[] = [];
  const e = 1e-3;
  const hard = typeof coat !== "number";
  const put = (u: number, v: number, mat: number) => {
    const p = at(u, v);
    const a = sub(at(Math.min(1, u + e), v), at(Math.max(0, u - e), v));
    const b = sub(at(u, Math.min(1, v + e)), at(u, Math.max(0, v - e)));
    data.push(...p, ...unit(cross(a, b)), mat);
  };
  if (!hard) {
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) put(i / nu, j / nv, coat);
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const a = i * (nv + 1) + j;
        index.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1);
      }
  } else
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const mat = coat((i + 0.5) / nu, (j + 0.5) / nv);
        const a = data.length / STRIDE;
        for (const [x, y] of [
          [0, 0],
          [0, 1],
          [1, 0],
          [1, 1],
        ])
          put((i + x) / nu, (j + y) / nv, mat);
        index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
  return { data: new Float32Array(data), index: new Uint16Array(index) };
}

export function join(...parts: Mesh[]): Mesh {
  const data = new Float32Array(parts.reduce((n, p) => n + p.data.length, 0));
  const index = new Uint16Array(parts.reduce((n, p) => n + p.index.length, 0));
  let d = 0;
  let k = 0;
  for (const p of parts) {
    data.set(p.data, d);
    for (let i = 0; i < p.index.length; i++) index[k + i] = p.index[i] + d / STRIDE;
    d += p.data.length;
    k += p.index.length;
  }
  return { data, index };
}

const TAU = Math.PI * 2;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const bow = (v: number, p: number) => Math.sign(v) * Math.abs(v) ** p;

/** A profile of [radius, height] turned round the y axis. */
const lathe = (profile: [number, number][], coat: Coat, sides = 18) =>
  grid(
    profile.length - 1,
    sides,
    (u, v) => {
      const s = u * (profile.length - 1);
      const i = Math.min(profile.length - 2, Math.floor(s));
      const [r, y] = [0, 1].map((k) => mix(profile[i][k], profile[i + 1][k], s - i));
      return [r * Math.cos(v * TAU), y, r * Math.sin(v * TAU)];
    },
    coat,
  );

const ball = (at: Vec, r: Vec, coat: Coat, n = 8) =>
  grid(
    n,
    n + 2,
    (u, v) => {
      const a = (u - 0.5) * Math.PI;
      const b = v * TAU;
      return [
        at[0] + r[0] * Math.cos(a) * Math.cos(b),
        at[1] + r[1] * Math.sin(a),
        at[2] + r[2] * Math.cos(a) * Math.sin(b),
      ];
    },
    coat,
  );

const stick = (a: Vec, b: Vec, r: number, coat: Coat, sides = 6) => {
  const d = unit(sub(b, a));
  const s = unit(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
  const t = cross(d, s);
  return grid(
    1,
    sides,
    (u, v) => {
      const c = Math.cos(v * TAU) * r;
      const w = Math.sin(v * TAU) * r;
      return [0, 1, 2].map((k) => mix(a[k], b[k], u) + s[k] * c + t[k] * w) as Vec;
    },
    coat,
  );
};

/** The hoop the hook has to go through, on three wires. Its middle is at `y`. */
export const HOOP: Record<"buoy" | "boat" | "fish", number> = {
  buoy: 0.25,
  boat: 0.255,
  fish: 0.2,
};
const hoop = (r: number, y: number, from: number) => {
  const tube = 0.0095;
  const ring = grid(
    24,
    7,
    (u, v) => {
      const a = u * TAU;
      const far = r + tube * Math.cos(v * TAU);
      return [far * Math.cos(a), y + tube * Math.sin(v * TAU), far * Math.sin(a)];
    },
    paint.white,
  );
  const wires = [0.4, 2.5, 4.6].map((a) =>
    stick([0, from, 0], [r * Math.cos(a), y, r * Math.sin(a)], 0.0045, paint.white, 4),
  );
  return join(ring, ...wires);
};

function boat(): Mesh {
  const L = 0.165;
  /* Round at the stern, pointed at the bow. */
  const half = (t: number) =>
    0.088 * (t < 0 ? (1 - (-t) ** 3.4) ** 0.55 : (1 - t ** 1.9) ** 0.8) + 0.001;
  const rail = (t: number) => 0.052 + 0.03 * Math.max(0, t) ** 2 + 0.008 * t * t;
  const hull = grid(
    16,
    10,
    (u, v) => {
      const t = u * 2 - 1;
      const a = v * Math.PI;
      return [
        t * L * (1 - 0.1 * Math.sin(a)),
        rail(t) - (0.105 - 0.02 * t * t) * Math.sin(a) ** 0.75,
        half(t) * bow(Math.cos(a), 0.72),
      ];
    },
    (_, v) => (v < 0.1 || v > 0.9 ? paint.white : paint.tint),
  );
  const edge = grid(
    36,
    6,
    (u, v) => {
      const a = u * TAU;
      const t = Math.cos(a);
      const w = half(t) * Math.sign(Math.sin(a) || 1);
      const c = Math.cos(v * TAU) * 0.0085;
      return [t * (L + c), rail(t) + Math.sin(v * TAU) * 0.0085, w + Math.sign(w) * c];
    },
    paint.white,
  );
  const deck = grid(
    12,
    4,
    (u, v) => {
      const t = (u * 2 - 1) * 0.96;
      return [t * L, rail(t) - 0.014, half(t) * (v * 2 - 1) * 0.96];
    },
    paint.wood,
  );
  const mast = stick([0.018, 0.04, 0], [0.018, 0.2, 0], 0.0085, paint.wood);
  const top = stick([0.018, 0.2, 0], [0, 0.212, 0], 0.0065, paint.wood);
  const sail = grid(
    8,
    6,
    (u, v) => {
      const wide = 0.15 * (1 - u) ** 0.85 + 0.006;
      const belly = Math.sin(v * Math.PI) * 0.034 * (1 - u * 0.7);
      return [0.006 - wide * v, 0.074 + u * 0.12 + 0.01 * v * (1 - u), belly];
    },
    (u) => (u > 0.36 && u < 0.64 ? paint.tint : paint.white),
  );
  return join(hull, edge, deck, mast, top, sail, hoop(0.05, HOOP.boat, 0.212));
}

function fish(): Mesh {
  const L = 0.15;
  const girth = (t: number) => {
    const s = (t + 1) / 2;
    return Math.max(0.12, 1.32 * s ** 0.62 * (1 - s ** 3.6) ** 0.55 + 0.14 * (1 - s));
  };
  const close = (u: number) => (u < 0.001 || u > 0.999 ? 0 : 1);
  const body = grid(
    16,
    12,
    (u, v) => {
      const t = u * 2 - 1;
      const g = girth(t) * close(u);
      const a = v * TAU;
      return [t * L, 0.034 + Math.cos(a) * 0.068 * g, Math.sin(a) * 0.05 * g];
    },
    (u, v) =>
      (u > 0.44 && u < 0.5) || (u > 0.31 && u < 0.37)
        ? paint.white
        : v > 0.33 && v < 0.67
          ? paint.white
          : paint.tint,
  );
  const fin = (side: number) =>
    grid(
      5,
      4,
      (u, v) => {
        const out = 0.085 * u;
        const tall = 0.012 + 0.07 * u;
        return [
          -L + 0.012 - out + Math.abs(v - 0.5) * -0.05 * u,
          0.036 + (v - 0.5) * 2 * tall,
          side * 0.008 * (1 - u * 0.6),
        ];
      },
      paint.tint,
    );
  const crest = [1, -1].map((side) =>
    grid(
      6,
      2,
      (u, v) => [
        0.055 - 0.13 * u,
        0.082 + v * 0.045 * Math.sin(u ** 0.7 * Math.PI),
        side * 0.006 * (1 - v),
      ],
      paint.tint,
    ),
  );
  const eyes = [1, -1].flatMap((side) => [
    ball([0.092, 0.056, side * 0.037], [0.016, 0.016, 0.009], paint.white, 6),
    ball([0.095, 0.057, side * 0.044], [0.008, 0.009, 0.005], paint.dark, 5),
  ]);
  const post = stick([0, 0.09, 0], [0, 0.162, 0], 0.0075, paint.wood);
  return join(body, fin(1), fin(-1), ...crest, ...eyes, post, hoop(0.041, HOOP.fish, 0.16));
}

function buoy(): Mesh {
  const base = lathe(
    [
      [0, -0.052],
      [0.07, -0.05],
      [0.1, -0.028],
      [0.108, 0.002],
      [0.1, 0.032],
      [0.078, 0.046],
      [0.05, 0.05],
    ],
    paint.tint,
    22,
  );
  const tower = lathe(
    [
      [0.056, 0.046],
      [0.05, 0.078],
      [0.044, 0.11],
      [0.038, 0.142],
      [0.032, 0.174],
      [0.022, 0.19],
      [0, 0.194],
    ],
    (u) => (Math.floor(u * 6) % 2 ? paint.tint : paint.white),
    16,
  );
  return join(base, tower, hoop(0.062, HOOP.buoy, 0.19));
}

/** A hook that hangs from the origin and opens to one side. */
function hook(): Mesh {
  const tube = 0.0075;
  const path = (t: number): Vec => {
    if (t < 0.35) return [0, -0.075 * (t / 0.35), 0];
    const a = ((t - 0.35) / 0.65) * Math.PI * 1.25;
    return [0.026 - 0.026 * Math.cos(a), -0.075 - 0.026 * Math.sin(a), 0];
  };
  const wire = grid(
    26,
    7,
    (u, v) => {
      const p = path(u);
      const d = unit(sub(path(Math.min(1, u + 0.01)), path(Math.max(0, u - 0.01))));
      const c = Math.cos(v * TAU) * tube * (u > 0.92 ? 1 - (u - 0.92) * 9 : 1);
      const w = Math.sin(v * TAU) * tube;
      return [p[0] - d[1] * c, p[1] + d[0] * c, w];
    },
    paint.steel,
  );
  return join(wire, ball([0, -0.004, 0], [0.022, 0.026, 0.022], paint.accent, 10));
}

/** The edge of the pond, a fat round kerb. Stripes are painted by the renderer. */
export const POND = 1;
export const KERB = { mid: 1.062, wide: 0.066, high: 0.062, y: 0.03 };
const kerb = () =>
  grid(
    160,
    12,
    (u, v) => {
      const a = u * TAU;
      const b = v * TAU;
      const far = KERB.mid + KERB.wide * bow(Math.cos(b), 0.8);
      return [far * Math.cos(a), KERB.y + KERB.high * bow(Math.sin(b), 0.8), far * Math.sin(a)];
    },
    (u) => (Math.floor(u * 40) % 2 ? paint.white : paint.accent),
  );

export const shapes = () => ({
  boat: boat(),
  fish: fish(),
  buoy: buoy(),
  hook: hook(),
  kerb: kerb(),
  drop: ball([0, 0, 0], [1, 1, 1], paint.steel, 5),
});
export type Shapes = ReturnType<typeof shapes>;

/** A bent tube that is made anew for every frame: the rod and the line. */
export function tube(points: Vec[], radius: (t: number) => number, coat: (t: number) => number) {
  const sides = 7;
  const n = points.length;
  const data = new Float32Array(n * (sides + 1) * STRIDE);
  const index = new Uint16Array((n - 1) * sides * 6);
  let k = 0;
  let q = 0;
  for (let i = 0; i < n; i++) {
    const d = unit(sub(points[Math.min(n - 1, i + 1)], points[Math.max(0, i - 1)]));
    const s = unit(cross(d, [0.3, 0.1, 1]));
    const t = cross(d, s);
    const r = radius(i / (n - 1));
    for (let j = 0; j <= sides; j++) {
      const c = Math.cos((j / sides) * TAU);
      const w = Math.sin((j / sides) * TAU);
      const o = [0, 1, 2].map((x) => s[x] * c + t[x] * w);
      data.set([...points[i].map((p, x) => p + o[x] * r), ...o, coat(i / (n - 1))] as number[], k);
      k += STRIDE;
      if (i < n - 1 && j < sides) {
        const a = i * (sides + 1) + j;
        index.set([a, a + 1, a + sides + 1, a + 1, a + sides + 2, a + sides + 1], q);
        q += 6;
      }
    }
  }
  return { data, index };
}
