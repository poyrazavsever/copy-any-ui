/** The three parts of an implant as triangle meshes. One unit is half the width of the crown. */
export type Mesh = { data: Float32Array; index: Uint16Array };

type Surface = (u: number, v: number) => [number, number, number];

/** Turns rows x cols samples (position, normal, occlusion) into an indexed mesh. */
function grid(rows: number, cols: number, sample: (row: number, col: number) => number[]): Mesh {
  const data = new Float32Array((rows + 1) * (cols + 1) * 7);
  const index = new Uint16Array(rows * cols * 6);
  let at = 0;
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      data.set(sample(r, c), at);
      at += 7;
    }
  }
  at = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = a + cols + 1;
      index.set([a, b, a + 1, a + 1, b, b + 1], at);
      at += 6;
    }
  }
  return { data, index };
}

const smoothMax = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + h * h * k * 0.25;
};

const step = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

const CUSPS = [
  [-0.52, -0.5, 0.4],
  [0.54, -0.48, 0.36],
  [0.52, 0.5, 0.27],
  [-0.54, 0.5, 0.33],
] as const;

/** Height of the biting surface: four cusps, a hollow between them and the fine grooves. */
function biting(x: number, z: number) {
  let h = 0.47;
  for (const [cx, cz, top] of CUSPS) {
    h += top * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / 0.17);
  }
  h -= 0.24 * Math.exp(-(x * x + z * z) / 0.1);
  const groove = (d: number) => 0.085 * Math.exp(-(d * d) / 0.0055);
  const reach = 1 - step(0.45, 0.95, Math.hypot(x, z));
  h -= groove(z - 0.06 * Math.sin(x * 4)) * reach;
  h -= groove(x + 0.05 * Math.sin(z * 5)) * reach;
  return h;
}

/** Below zero inside the crown, above zero outside. */
function crownField(x: number, y: number, z: number) {
  const flat = (Math.abs(x) ** 2.6 + Math.abs(z * 1.06) ** 2.6) ** (1 / 2.6);
  const angle = Math.atan2(z, x);
  const belly = 0.6 + 0.42 * step(-1.15, 0.2, y) - 0.17 * step(0.2, 1.05, y);
  const lobes = 1 + 0.035 * Math.cos(4 * angle + Math.PI) * step(-0.5, 0.6, y);
  const side = flat - belly * lobes;
  return smoothMax(smoothMax(side, (y - biting(x, z)) * 0.8, 0.26), -(y + 1), 0.3);
}

export function crown(): Mesh {
  const e = 0.004;
  return grid(150, 176, (r, c) => {
    const polar = (r / 150) * Math.PI;
    const turn = (c / 176) * Math.PI * 2;
    const dx = Math.sin(polar) * Math.cos(turn);
    const dy = Math.cos(polar);
    const dz = Math.sin(polar) * Math.sin(turn);
    let near = 0;
    let far = 2;
    for (let i = 0; i < 20; i++) {
      const mid = (near + far) / 2;
      if (crownField(dx * mid, dy * mid - 0.1, dz * mid) < 0) near = mid;
      else far = mid;
    }
    const x = dx * near;
    const y = dy * near - 0.1;
    const z = dz * near;
    let nx = crownField(x + e, y, z) - crownField(x - e, y, z);
    let ny = crownField(x, y + e, z) - crownField(x, y - e, z);
    let nz = crownField(x, y, z + e) - crownField(x, y, z - e);
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;
    // How open the surface is: the field a little way out is smaller inside a groove.
    const open = crownField(x + nx * 0.22, y + ny * 0.22, z + nz * 0.22) / 0.2;
    return [x, y, z, nx, ny, nz, Math.min(Math.max(open, 0), 1)];
  });
}

/** Rounds the corners of an outline (radius, height) so the turned metal catches the light. */
function outline(points: [number, number, number?][]) {
  const out: { r: number; y: number; nr: number; ny: number; ao: number }[] = [];
  const dir = (a: number[], b: number[]) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / len, (b[1] - a[1]) / len, len];
  };
  points.forEach((p, i) => {
    const before = i > 0 ? dir(points[i - 1] as number[], p as number[]) : null;
    const after = i < points.length - 1 ? dir(p as number[], points[i + 1] as number[]) : null;
    const a = before ?? after;
    const b = after ?? before;
    if (!a || !b) return;
    const cut = Math.min(0.035, a[2] * 0.45, b[2] * 0.45);
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      const u = 1 - t;
      const tr = a[0] * u + b[0] * t;
      const ty = a[1] * u + b[1] * t;
      const len = Math.hypot(tr, ty) || 1;
      out.push({
        r: Math.max(p[0] - a[0] * cut * u * u + b[0] * cut * t * t, 0),
        y: p[1] - a[1] * cut * u * u + b[1] * cut * t * t,
        nr: ty / len,
        ny: -tr / len,
        ao: p[2] ?? 1,
      });
    }
  });
  return out;
}

function lathe(points: [number, number, number?][]): Mesh {
  const line = outline(points);
  return grid(line.length - 1, 96, (r, c) => {
    const { r: radius, y, nr, ny, ao } = line[r];
    const t = (c / 96) * Math.PI * 2;
    return [
      radius * Math.cos(t),
      y,
      radius * Math.sin(t),
      nr * Math.cos(t),
      ny,
      nr * Math.sin(t),
      ao,
    ];
  });
}

/** Listed from the bottom up, so that normals point outwards. */
export const abutment = () =>
  lathe([
    [0, -1.02],
    [0.27, -1.02],
    [0.34, -0.9],
    [0.3, -0.74, 0.5],
    [0.56, -0.74, 0.7],
    [0.62, -0.66],
    [0.6, -0.56],
    [0.47, -0.52, 0.6],
    [0.46, -0.44, 0.8],
    [0.36, 0.34],
    [0.31, 0.39, 0.5],
    [0.36, 0.46, 0.8],
    [0.37, 0.58],
    [0.27, 0.74],
    [0.17, 0.75],
    [0.15, 0.66, 0.2],
    [0.14, 0.4, 0.05],
    [0, 0.4, 0.05],
  ]);

export const implantHead = () =>
  lathe([
    [0.47, 0.18, 0.5],
    [0.5, 0.3],
    [0.53, 0.72],
    [0.5, 0.78, 0.6],
    [0.62, 0.84],
    [0.65, 0.98],
    [0.58, 1.07],
    [0.43, 1.07],
    [0.39, 0.98, 0.25],
    [0.36, 0.7, 0.05],
    [0, 0.7, 0.05],
  ]);

const PITCH = 0.215;

export function implantThread(): Mesh {
  const top = 0.24;
  const bottom = -1.72;
  const surface: Surface = (turn, y) => {
    const taper = 0.36 + 0.1 * step(-1.7, 0.1, y);
    const tip = Math.sqrt(Math.max(1 - Math.max((-1.46 - y) / 0.262, 0) ** 2, 0));
    const wave = Math.abs(Math.sin(Math.PI * (y / PITCH + turn / (Math.PI * 2))));
    const ridge = 1 - wave ** 5;
    const run = step(0.22, 0.02, y) * tip;
    const radius = taper * (0.35 + 0.65 * tip) * (tip > 0 ? 1 : 0) + 0.085 * ridge * run;
    return [radius * Math.cos(turn), y, radius * Math.sin(turn)];
  };
  return grid(260, 96, (r, c) => {
    const y = top + ((bottom - top) * r) / 260;
    const t = (c / 96) * Math.PI * 2;
    const [px, py, pz] = surface(t, y);
    const a = surface(t + 0.01, y);
    const b = surface(t, y - 0.004);
    const u = [a[0] - px, a[1] - py, a[2] - pz];
    const v = [b[0] - px, b[1] - py, b[2] - pz];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const len = Math.hypot(...n) || 1;
    const out = n[0] * px + n[2] * pz < 0 ? -1 : 1;
    n = n.map((k) => (k / len) * out);
    const wave = Math.abs(Math.sin(Math.PI * (y / PITCH + t / (Math.PI * 2))));
    return [px, py, pz, n[0], n[1], n[2], 1 - 0.75 * wave ** 8];
  });
}
