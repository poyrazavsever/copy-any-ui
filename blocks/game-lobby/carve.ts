/*
 * The carver's bench. An animal is written down as a few soft solids that melt into each other;
 * this file measures the distance to them and pulls a smooth skin over the result.
 */

export type Solid = (x: number, y: number, z: number) => number;
export type V3 = [number, number, number];

const DEG = Math.PI / 180;
/* Math.hypot is careful and slow; this runs millions of times. */
const long = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);

/** An egg: centre, radii, and how far it leans forward (degrees) and turns to the side. */
export function egg(c: V3, r: V3, lean = 0, turn = 0): Solid {
  const [cl, sl] = [Math.cos(lean * DEG), Math.sin(lean * DEG)];
  const [ct, st] = [Math.cos(turn * DEG), Math.sin(turn * DEG)];
  return (px, py, pz) => {
    const dx = px - c[0];
    const dy = py - c[1];
    const dz = pz - c[2];
    const ax = dx * ct - dz * st;
    const z = dx * st + dz * ct;
    const x = ax * cl + dy * sl;
    const y = dy * cl - ax * sl;
    const a = long(x / r[0], y / r[1], z / r[2]);
    const b = long(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]));
    return b < 1e-6 ? -Math.min(r[0], r[1], r[2]) : (a * (a - 1)) / b;
  };
}

/** A line of any number of points, thick or thin at each of them: horns, curls, shells. */
export function limb(...p: [x: number, y: number, z: number, r: number][]): Solid {
  const parts = p.slice(1).map((b, i) => {
    const a = p[i];
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    return [...a, ...d, b[3] - a[3], d[0] * d[0] + d[1] * d[1] + d[2] * d[2]];
  });
  return (x, y, z) => {
    let best = 1e9;
    for (const s of parts) {
      const px = x - s[0];
      const py = y - s[1];
      const pz = z - s[2];
      const t = Math.min(1, Math.max(0, (px * s[4] + py * s[5] + pz * s[6]) / s[8]));
      const d = long(px - s[4] * t, py - s[5] * t, pz - s[6] * t) - s[3] - s[7] * t;
      if (d < best) best = d;
    }
    return best;
  };
}

/** The same, bent softly through its points: necks, ears, legs. */
export function bend(...p: [x: number, y: number, z: number, r: number][]): Solid {
  const out: [number, number, number, number][] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    for (let s = 0; s < 5; s++) {
      const t = s / 5;
      out.push(
        [0, 1, 2, 3].map(
          (k) =>
            b[k] +
            0.5 *
              t *
              (c[k] -
                a[k] +
                t *
                  (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k]))),
        ) as [number, number, number, number],
      );
    }
  }
  /* Neighbouring pieces melt a little, or the joints would show as rings. */
  const pieces = out.map((o, i) => limb(o, out[i + 1] ?? p[p.length - 1]));
  const k = Math.max(0.05, ...p.map((q) => q[3] * 0.7));
  return (x, y, z) => {
    let d = pieces[0](x, y, z);
    for (let i = 1; i < pieces.length; i++) {
      const e = pieces[i](x, y, z);
      const h = Math.max(k - Math.abs(d - e), 0) / k;
      d = Math.min(d, e) - h * h * k * 0.12;
    }
    return d;
  };
}

/** The same on both sides of the animal. */
export const both =
  (s: Solid): Solid =>
  (x, y, z) =>
    s(x, y, Math.abs(z));

/** Solids melted together; k is how far the melting reaches. */
export function melt(k: number, ...all: Solid[]): Solid {
  return (x, y, z) => {
    let d = all[0](x, y, z);
    for (let i = 1; i < all.length; i++) {
      const e = all[i](x, y, z);
      const h = Math.max(k - Math.abs(d - e), 0) / k;
      d = Math.min(d, e) - h * h * k * 0.25;
    }
    return d;
  };
}

/** A thin layer over a solid, only where the second solid is: saddles, bellies, patches. */
export function coat(over: Solid, where: Solid, thick = 0.02, soft = 0.03): Solid {
  return (x, y, z) => {
    const a = over(x, y, z) - thick;
    const b = where(x, y, z);
    const h = Math.max(soft - Math.abs(a - b), 0) / soft;
    return Math.max(a, b) + h * h * soft * 0.25;
  };
}

export type Part = { tone: number; solid: Solid; from: V3; to: V3; step: number };
export type Skin = { data: Float32Array; index: Uint32Array };

/** Floats per corner: position, normal, tone, shade. */
export const STRIDE = 8;

/** Finds the skin of one part: one corner in every cell the surface runs through, pulled onto it. */
function* skinOf(part: Part, near: Solid, data: number[], index: number[]) {
  const { solid, from, to, step, tone } = part;
  const n = [0, 1, 2].map((i) => Math.ceil((to[i] - from[i]) / step) + 1);
  const [nx, ny, nz] = n;
  const field = new Float32Array(nx * ny * nz);
  const id = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  /* Every fourth point first: far from the surface the rest can be guessed. */
  const B = 4;
  const reach = step * B * 1.8;
  for (let k0 = 0; k0 < nz; k0 += B) {
    yield;
    for (let j0 = 0; j0 < ny; j0 += B)
      for (let i0 = 0; i0 < nx; i0 += B) {
        const mid = solid(
          from[0] + (i0 + 1.5) * step,
          from[1] + (j0 + 1.5) * step,
          from[2] + (k0 + 1.5) * step,
        );
        const far = Math.abs(mid) > reach;
        for (let k = k0; k < Math.min(nz, k0 + B); k++)
          for (let j = j0; j < Math.min(ny, j0 + B); j++)
            for (let i = i0; i < Math.min(nx, i0 + B); i++)
              field[id(i, j, k)] = far
                ? mid
                : solid(from[0] + i * step, from[1] + j * step, from[2] + k * step);
      }
  }
  const cell = new Int32Array(nx * ny * nz).fill(-1);
  const e = step * 0.3;
  for (let k = 0; k < nz - 1; k++) {
    yield;
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let sx = 0;
        let sy = 0;
        let sz = 0;
        let count = 0;
        const v = (c: number) => field[id(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))];
        for (let c = 0; c < 8; c++)
          for (const axis of [1, 2, 4]) {
            if (c & axis) continue;
            const a = v(c);
            const b = v(c | axis);
            if (a < 0 === b < 0) continue;
            const t = a / (a - b);
            sx += (c & 1) + (axis === 1 ? t : 0);
            sy += ((c >> 1) & 1) + (axis === 2 ? t : 0);
            sz += (c >> 2) + (axis === 4 ? t : 0);
            count++;
          }
        if (!count) continue;
        let x = from[0] + (i + sx / count) * step;
        let y = from[1] + (j + sy / count) * step;
        let z = from[2] + (k + sz / count) * step;
        let gx = 0;
        let gy = 1;
        let gz = 0;
        for (let turn = 0; turn < 2; turn++) {
          gx = solid(x + e, y, z) - solid(x - e, y, z);
          gy = solid(x, y + e, z) - solid(x, y - e, z);
          gz = solid(x, y, z + e) - solid(x, y, z - e);
          const l = long(gx, gy, gz) || 1;
          gx /= l;
          gy /= l;
          gz /= l;
          if (turn) break;
          const slope = Math.max(0.35, l / (2 * e));
          const d = Math.max(-step, Math.min(step, solid(x, y, z) / slope));
          x -= gx * d;
          y -= gy * d;
          z -= gz * d;
        }
        /* How open the place is: hollows between legs and body stay darker. */
        let open = 1;
        for (const [far, weight] of [
          [0.07, 0.4],
          [0.2, 0.42],
        ]) {
          const gap = near(x + gx * far, y + gy * far, z + gz * far) / far;
          open -= weight * (1 - Math.max(0, Math.min(1, gap)));
        }
        cell[id(i, j, k)] = data.length / STRIDE;
        data.push(x, y, z, gx, gy, gz, tone, open);
      }
  }
  const dir = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const at = id(i, j, k);
        for (let a = 0; a < 3; a++) {
          const inside = field[at] < 0;
          if (inside === field[at + dir[a]] < 0) continue;
          const u = dir[(a + 1) % 3];
          const w = dir[(a + 2) % 3];
          const q = [cell[at], cell[at - u], cell[at - u - w], cell[at - w]];
          if (q.some((c) => c < 0)) continue;
          if (inside) index.push(q[0], q[1], q[2], q[0], q[2], q[3]);
          else index.push(q[0], q[2], q[1], q[0], q[3], q[2]);
        }
      }
}

/** Carves in small steps: whoever asks may stop between two of them to let the page breathe. */
export function* carve(parts: Part[]): Generator<undefined, Skin> {
  const data: number[] = [];
  const index: number[] = [];
  const near: Solid = (x, y, z) => {
    let d = 1e9;
    for (const p of parts) d = Math.min(d, p.solid(x, y, z));
    return d;
  };
  for (const p of parts) yield* skinOf(p, near, data, index);
  return { data: new Float32Array(data), index: new Uint32Array(index) };
}
