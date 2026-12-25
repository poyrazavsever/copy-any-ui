// Small mesh kit for the plane: bevelled extrusions, turned parts and the curl of wood.
// Every vertex is 8 numbers: position (3), normal (3), grain coordinate on the board (2).

export type V2 = [number, number];
export type Mat = Float32Array;

export const STRIDE = 8;

export function mul(a: Mat, b: Mat): Mat {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] =
        a[r] * b[c * 4] +
        a[4 + r] * b[c * 4 + 1] +
        a[8 + r] * b[c * 4 + 2] +
        a[12 + r] * b[c * 4 + 3];
  return o;
}

export const translate = (x: number, y: number, z: number): Mat =>
  new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);

export function rotate(axis: "x" | "y" | "z", a: number): Mat {
  const c = Math.cos(a);
  const s = Math.sin(a);
  if (axis === "x") return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
  if (axis === "y") return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
  return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

/** Moves a finished mesh in place (rotations and translations only). */
export function place(mesh: number[], m: Mat): number[] {
  for (let i = 0; i < mesh.length; i += STRIDE) {
    const [x, y, z, a, b, c] = mesh.slice(i, i + 6);
    for (let k = 0; k < 3; k++) {
      mesh[i + k] = m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k];
      mesh[i + 3 + k] = m[k] * a + m[4 + k] * b + m[8 + k] * c;
    }
  }
  return mesh;
}

/** Closed outline from straight points ("L") and cubic curves, sampled finely enough to look drawn. */
export function outline(start: V2, parts: (V2 | [V2, V2, V2])[]): V2[] {
  const out: V2[] = [start];
  for (const part of parts) {
    if (typeof part[0] === "number") {
      out.push(part as V2);
      continue;
    }
    const p0 = out[out.length - 1];
    const [p1, p2, p3] = part as [V2, V2, V2];
    for (let i = 1; i <= 16; i++) {
      const t = i / 16;
      const u = 1 - t;
      out.push([
        u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
      ]);
    }
  }
  return out;
}

/** Closed smooth outline through all points. */
export function smooth(pts: V2[], steps = 8): V2[] {
  const n = pts.length;
  const out: V2[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const f = (j: 0 | 1) =>
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  return out;
}

function triangulate(p: V2[]): number[] {
  const idx = p.map((_, i) => i);
  const out: number[] = [];
  const cross = (a: V2, b: V2, c: V2) =>
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let guard = 0;
  while (idx.length > 3 && guard++ < 4000) {
    let cut = false;
    for (let i = 0; i < idx.length; i++) {
      const ia = idx[(i + idx.length - 1) % idx.length];
      const ib = idx[i];
      const ic = idx[(i + 1) % idx.length];
      if (cross(p[ia], p[ib], p[ic]) <= 1e-9) continue;
      const blocked = idx.some(
        (k) =>
          k !== ia &&
          k !== ib &&
          k !== ic &&
          cross(p[ia], p[ib], p[k]) >= 0 &&
          cross(p[ib], p[ic], p[k]) >= 0 &&
          cross(p[ic], p[ia], p[k]) >= 0,
      );
      if (blocked) continue;
      out.push(ia, ib, ic);
      idx.splice(i, 1);
      cut = true;
      break;
    }
    if (!cut) idx.splice(0, 1);
  }
  if (idx.length === 3) out.push(...idx);
  return out;
}

/** Pushes an outline (counter-clockwise) from z0 to z1 with a round bevel. */
export function extrude(raw: V2[], z0: number, z1: number, bevel: number, steps = 4): number[] {
  const p = raw.filter((q, i) => {
    const n = raw[(i + 1) % raw.length];
    return Math.hypot(q[0] - n[0], q[1] - n[1]) > 1e-4;
  });
  const n = p.length;
  const edge = p.map((a, i) => {
    const b = p[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] as V2;
  });
  const miter = p.map((_, i) => {
    const a = edge[(i + n - 1) % n];
    const b = edge[i];
    const k = Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]);
    return [(a[0] + b[0]) / k, (a[1] + b[1]) / k] as V2;
  });
  // The normal of corner i as seen from edge e: shared when the turn is gentle, split when sharp.
  const normal = (i: number, e: number): V2 => {
    const a = edge[(i + n - 1) % n];
    const b = edge[i];
    if (a[0] * b[0] + a[1] * b[1] < 0.8) return edge[e];
    const l = Math.hypot(a[0] + b[0], a[1] + b[1]);
    return [(a[0] + b[0]) / l, (a[1] + b[1]) / l];
  };
  const rings: { inset: number; z: number; out: number; nz: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = ((i / steps) * Math.PI) / 2;
    const [s, c] = [Math.sin(a), Math.cos(a)];
    rings.push({ inset: bevel * (1 - s), z: z1 - bevel * (1 - c), out: s, nz: c });
  }
  for (let i = steps; i >= 0; i--) {
    const r = rings[i];
    rings.push({ inset: r.inset, z: z0 + z1 - r.z, out: r.out, nz: -r.nz });
  }
  const m: number[] = [];
  const vert = (i: number, e: number, r: (typeof rings)[number]) => {
    const nn = normal(i, e);
    const x = p[i][0] - miter[i][0] * r.inset;
    const y = p[i][1] - miter[i][1] * r.inset;
    m.push(x, y, r.z, nn[0] * r.out, nn[1] * r.out, r.nz, 0, 0);
  };
  for (let k = 0; k < rings.length - 1; k++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const [a, b] = [rings[k], rings[k + 1]];
      vert(i, i, a);
      vert(i, i, b);
      vert(j, i, b);
      vert(i, i, a);
      vert(j, i, b);
      vert(j, i, a);
    }
  const inner = p.map((q, i) => [q[0] - miter[i][0] * bevel, q[1] - miter[i][1] * bevel] as V2);
  const tri = triangulate(inner);
  for (const t of tri) m.push(inner[t][0], inner[t][1], z1, 0, 0, 1, 0, 0);
  for (const t of tri) m.push(inner[t][0], inner[t][1], z0, 0, 0, -1, 0, 0);
  return m;
}

/** Turns a profile of [radius, height] around the y axis. */
export function lathe(profile: V2[], sides = 48): number[] {
  const m: number[] = [];
  const nor = profile.map((_, i) => {
    const a = profile[Math.max(0, i - 1)];
    const b = profile[Math.min(profile.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] as V2;
  });
  const v = (i: number, k: number) => {
    const a = (k / sides) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const [r, y] = profile[i];
    m.push(r * c, y, r * s, nor[i][0] * c, nor[i][1], nor[i][0] * s, 0, 0);
  };
  for (let i = 0; i < profile.length - 1; i++)
    for (let k = 0; k < sides; k++) {
      v(i, k);
      v(i + 1, k);
      v(i + 1, k + 1);
      v(i, k);
      v(i + 1, k + 1);
      v(i, k + 1);
    }
  return m;
}

/** An open curve through points, for turned profiles. */
export function through(pts: V2[], steps = 8): V2[] {
  const out: V2[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[i];
    const c = pts[i + 1];
    const d = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const f = (j: 0 | 1) =>
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      out.push([Math.max(0, f(0)), f(1)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export const CURL_WIDTH = 0.35;
const ACROSS = 6;
export const CURL_STEPS = 260;
export const CURL_FLOATS = CURL_STEPS * ACROSS * 6 * STRIDE;

export type Curl = {
  /** length of the shaving in world units */
  length: number;
  /** 0 paper thin, 1 thick */
  thick: number;
  /** 1 while it still sits in the throat of the plane, 0 once it is loose */
  held: number;
  /** a small spring that opens and closes the roll */
  sway: number;
  /** where on the board it started, for its grain */
  from: number;
  /** which face of the board: 1 or -1 */
  face: number;
};

/**
 * The shaving as a ribbon. It is walked from the mouth of the plane back to its free end: first
 * straight up along the blade, then rolled with a radius that grows with the wood already inside.
 * Returns the number of floats written; quads are ordered back to front along `view`.
 */
export function curlMesh(c: Curl, view: [number, number, number], out: Float32Array): number {
  const n = Math.max(8, Math.min(CURL_STEPS, Math.ceil(c.length * 34)));
  const du = c.length / n;
  const inner = (0.15 + 0.13 * c.thick) * (1 + c.sway);
  const grow = 0.017 + 0.012 * c.thick;
  const lead = 0.92 * c.held;
  const drift = 0.085 + 0.03 * (1 - c.thick);
  let phi = 2.18;
  let x = 0;
  let y = 0;
  let z = 0;
  const px: number[] = [];
  const nx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i * du;
    px.push(x, y, z);
    nx.push(phi);
    const t = lead > 0.01 ? Math.min(1, Math.max(0, (u - lead * 0.55) / (lead * 0.55))) : 1;
    const bend = t * t * (3 - 2 * t);
    const r = Math.sqrt(inner * inner + 2 * grow * Math.max(0, c.length - u));
    phi -= ((bend + 0.06 * (1 - bend)) / r) * du;
    x += Math.cos(phi) * du;
    y += Math.sin(phi) * du;
    z += drift * bend * du * (1 + 0.8 * (u / 5));
  }
  const order = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) =>
      px[a * 3] * view[0] +
      px[a * 3 + 1] * view[1] +
      px[a * 3 + 2] * view[2] -
      (px[b * 3] * view[0] + px[b * 3 + 1] * view[1] + px[b * 3 + 2] * view[2]),
  );
  let o = 0;
  const v = (i: number, j: number) => {
    const w = (j / ACROSS) * 2 - 1;
    const end = Math.min(1, ((n - i) * du) / 0.1);
    // The free end is torn a little: narrower, with a slant.
    const half = CURL_WIDTH * (0.72 + 0.28 * Math.sqrt(end)) + (1 - end) * 0.05 * w;
    const phiI = nx[i];
    const cup = 0.018 * w * w;
    const [sx, sy] = [Math.sin(phiI), -Math.cos(phiI)];
    out[o++] = px[i * 3] + sx * cup;
    out[o++] = px[i * 3 + 1] + sy * cup;
    out[o++] = px[i * 3 + 2] + w * half;
    const tilt = 0.1 * w;
    out[o++] = sx;
    out[o++] = sy;
    out[o++] = -tilt;
    out[o++] = c.from + ((n - i) * du) / 1.5;
    out[o++] = w * half * c.face;
  };
  for (const i of order)
    for (let j = 0; j < ACROSS; j++) {
      v(i, j);
      v(i + 1, j);
      v(i + 1, j + 1);
      v(i, j);
      v(i + 1, j + 1);
      v(i, j + 1);
    }
  return o;
}
