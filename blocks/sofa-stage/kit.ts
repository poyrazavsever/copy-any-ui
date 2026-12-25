/** The furniture: soft boxes with round edges, measured in metres and turned into triangles. */
type V3 = [number, number, number];
export type Part = {
  at: V3;
  /** Half sizes, and the radius of the edges. */
  half: V3;
  r: number;
  /** How far each side swells in the middle. */
  puff?: V3;
  /** Leans back (about x) and to the side (about z), in radians. */
  lean?: number;
  roll?: number;
  /** The two faces across this axis are edged with piping. */
  pipe?: 0 | 1 | 2;
  wood?: boolean;
  crease?: number;
};

const foot = (x: number, z: number): Part => ({
  at: [x, 0.06, z],
  half: [0.055, 0.062, 0.055],
  r: 0.05,
  wood: true,
});

export const sofa: Part[] = [
  { at: [0, 0.225, 0.02], half: [1.02, 0.115, 0.43], r: 0.09, crease: 0.4 },
  { at: [0, 0.47, -0.35], half: [1.05, 0.34, 0.13], r: 0.12, lean: 0.1, crease: 0.5 },
  { at: [-1.0, 0.39, 0.03], half: [0.185, 0.28, 0.49], r: 0.17, puff: [0.03, 0.03, 0.02], pipe: 2 },
  { at: [1.0, 0.39, 0.03], half: [0.185, 0.28, 0.49], r: 0.17, puff: [0.03, 0.03, 0.02], pipe: 2 },
  {
    at: [-0.412, 0.425, 0.115],
    half: [0.408, 0.115, 0.4],
    r: 0.075,
    puff: [0, 0.055, 0.02],
    pipe: 1,
    crease: 1,
  },
  {
    at: [0.412, 0.425, 0.115],
    half: [0.408, 0.115, 0.4],
    r: 0.075,
    puff: [0, 0.055, 0.02],
    pipe: 1,
    crease: 1,
  },
  {
    at: [-0.41, 0.72, -0.165],
    half: [0.4, 0.235, 0.115],
    r: 0.1,
    puff: [0, 0.03, 0.06],
    lean: 0.24,
    pipe: 2,
    crease: 1.3,
  },
  {
    at: [0.41, 0.72, -0.165],
    half: [0.4, 0.235, 0.115],
    r: 0.1,
    puff: [0, 0.03, 0.06],
    lean: 0.24,
    pipe: 2,
    crease: 1.3,
  },
  {
    at: [-0.63, 0.69, 0.09],
    half: [0.2, 0.2, 0.05],
    r: 0.045,
    puff: [0, 0, 0.065],
    lean: 0.34,
    roll: 0.13,
    pipe: 2,
    crease: 1.4,
  },
  foot(-0.86, 0.36),
  foot(0.86, 0.36),
  foot(-0.86, -0.3),
  foot(0.86, -0.3),
];

/** Which part of the sofa is the small pillow. */
export const PILLOW = 8;

export const chair: Part[] = [
  { at: [0, 0.225, 0.02], half: [0.44, 0.115, 0.43], r: 0.09, crease: 0.4 },
  { at: [0, 0.47, -0.35], half: [0.46, 0.34, 0.13], r: 0.12, lean: 0.1 },
  {
    at: [-0.42, 0.39, 0.03],
    half: [0.165, 0.28, 0.49],
    r: 0.15,
    puff: [0.03, 0.03, 0.02],
    pipe: 2,
  },
  { at: [0.42, 0.39, 0.03], half: [0.165, 0.28, 0.49], r: 0.15, puff: [0.03, 0.03, 0.02], pipe: 2 },
  {
    at: [0, 0.425, 0.115],
    half: [0.27, 0.115, 0.4],
    r: 0.075,
    puff: [0, 0.055, 0.02],
    pipe: 1,
    crease: 1,
  },
  {
    at: [0, 0.72, -0.165],
    half: [0.29, 0.235, 0.115],
    r: 0.1,
    puff: [0, 0.03, 0.06],
    lean: 0.24,
    pipe: 2,
    crease: 1.3,
  },
  foot(-0.34, 0.36),
  foot(0.34, 0.36),
];

export const pouf: Part[] = [
  {
    at: [0, 0.28, 0],
    half: [0.36, 0.2, 0.36],
    r: 0.18,
    puff: [0.03, 0.05, 0.03],
    pipe: 1,
    crease: 1,
  },
  foot(-0.2, 0.2),
  foot(0.2, 0.2),
  foot(-0.2, -0.2),
  foot(0.2, -0.2),
];

const turn = ([x, y, z]: V3, lean = 0, roll = 0): V3 => {
  const [cr, sr, cl, sl] = [Math.cos(roll), Math.sin(roll), Math.cos(lean), Math.sin(lean)];
  const u = x * cr - y * sr;
  const v = x * sr + y * cr;
  // Leaning back moves the top away from the viewer.
  return [u, v * cl + z * sl, z * cl - v * sl];
};
const back = ([x, y, z]: V3, lean = 0, roll = 0): V3 => {
  const [cr, sr, cl, sl] = [Math.cos(roll), Math.sin(roll), Math.cos(lean), Math.sin(lean)];
  const v = y * cl - z * sl;
  const w = z * cl + y * sl;
  return [x * cr + v * sr, v * cr - x * sr, w];
};

const far = (part: Part, p: V3) => {
  const q = back([p[0] - part.at[0], p[1] - part.at[1], p[2] - part.at[2]], part.lean, part.roll);
  const d = q.map((v, i) => Math.abs(v) - part.half[i] + part.r);
  const out = Math.hypot(...d.map((v) => Math.max(v, 0)));
  return out + Math.min(0, Math.max(...d)) - part.r;
};
const near = (parts: Part[], p: V3) => {
  let least = 9;
  for (const part of parts) least = Math.min(least, far(part, p));
  return least;
};

/** Where a ray meets the furniture, and which part it is. */
export function hit(parts: Part[], from: V3, dir: V3) {
  let t = 2;
  for (let i = 0; i < 90 && t < 12; i++) {
    const p = from.map((v, k) => v + dir[k] * t) as V3;
    const d = near(parts, p);
    if (d < 0.003) {
      const part = parts.reduce((b, q, j) => (far(q, p) < far(parts[b], p) ? j : b), 0);
      const e = 0.004;
      const n = [0, 1, 2].map((k) => {
        const s = [...p] as V3;
        s[k] += e;
        return far(parts[part], s) - far(parts[part], p);
      });
      const l = Math.hypot(...n) || 1;
      return { part, p, n: n.map((v) => v / l) as V3 };
    }
    t += Math.max(0.004, d);
  }
  return null;
}

/** position 3, normal 3, cloth 2, edge 1, part 1, wood 1, shade 1 */
export const STRIDE = 12;
const ROUND = 5;

export function build(parts: Part[], fine = 14) {
  const data: number[] = [];
  const index: number[] = [];
  parts.forEach((part, id) => {
    const { half, r, puff = [0, 0, 0], pipe, wood, crease = 0 } = part;
    const flat = wood ? 2 : fine;
    const steps = flat + ROUND * 2;
    const core = half.map((h) => h - r);
    const arc = core.map((c) => c + (r * Math.PI) / 4);
    /** Core offset and edge angle for step i along an axis. */
    const lay = (i: number, axis: number) => {
      if (i < ROUND) return [-core[axis], ((i - ROUND) / ROUND) * (Math.PI / 4)];
      if (i > ROUND + flat) return [core[axis], ((i - ROUND - flat) / ROUND) * (Math.PI / 4)];
      return [core[axis] * (((i - ROUND) / flat) * 2 - 1), 0];
    };
    const start = data.length / STRIDE;
    const points: V3[] = [];
    const extra: number[][] = [];
    const tris: number[] = [];
    for (let axis = 0; axis < 3; axis++)
      for (const side of [-1, 1]) {
        const a = axis === 0 ? 2 : 0;
        const b = axis === 1 ? 2 : 1;
        const first = points.length;
        for (let j = 0; j <= steps; j++)
          for (let i = 0; i <= steps; i++) {
            const [ca, ta] = lay(i, a);
            const [cb, tb] = lay(j, b);
            const d = [0, 0, 0];
            d[axis] = side;
            d[a] = Math.tan(ta);
            d[b] = Math.tan(tb);
            const l = Math.hypot(...d);
            const p = [0, 0, 0] as V3;
            p[axis] = side * core[axis] + (d[axis] / l) * r;
            p[a] = ca + (d[a] / l) * r;
            p[b] = cb + (d[b] / l) * r;
            const w = p.map((v, k) => 1 - (v / half[k]) ** 2);
            const swell = p.map(
              (v, k) => (v / half[k]) * puff[k] * w[(k + 1) % 3] * w[(k + 2) % 3],
            );
            const s = id * 2.7;
            const fold =
              crease *
              0.0035 *
              (Math.sin(p[0] * 17 + p[1] * 9 + s) * Math.sin(p[2] * 13 - p[1] * 21 + s) +
                0.7 * Math.sin(p[0] * 7 - p[2] * 23 + p[1] * 15 + s * 2));
            for (let k = 0; k < 3; k++) p[k] += swell[k] + (d[k] / l) * fold;
            const u = ca + r * ta;
            const v = cb + r * tb;
            // The cloth runs over the top and down the front without a jump.
            const cloth = axis === 1 ? [u, side * v] : [u, arc[2] + arc[1] - v];
            if (axis === 0) cloth[0] += 0.31;
            let edge = 1;
            if (pipe !== undefined) {
              const na = arc[a] - Math.abs(u);
              const nb = arc[b] - Math.abs(v);
              edge = axis === pipe ? Math.min(na, nb) : a === pipe ? na : nb;
            }
            points.push(p);
            extra.push([cloth[0], cloth[1], edge, id, wood ? 1 : 0]);
          }
        const flip = side * (axis === 0 ? -1 : axis === 1 ? -1 : 1) > 0;
        for (let j = 0; j < steps; j++)
          for (let i = 0; i < steps; i++) {
            const q = first + j * (steps + 1) + i;
            const n = q + steps + 1;
            if (flip) tris.push(q, q + 1, n, q + 1, n + 1, n);
            else tris.push(q, n, q + 1, q + 1, n, n + 1);
          }
      }
    // Normals, shared by points that lie on each other.
    const sums = new Map<string, V3>();
    const key = (p: V3) => p.map((v) => Math.round(v * 5000)).join();
    const names = points.map(key);
    for (let t = 0; t < tris.length; t += 3) {
      const [p, q, w] = [points[tris[t]], points[tris[t + 1]], points[tris[t + 2]]];
      const e = q.map((v, k) => v - p[k]);
      const f = w.map((v, k) => v - p[k]);
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      for (const i of [tris[t], tris[t + 1], tris[t + 2]]) {
        const sum = sums.get(names[i]) ?? [0, 0, 0];
        for (let k = 0; k < 3; k++) sum[k] += n[k];
        sums.set(names[i], sum);
      }
    }
    points.forEach((p, i) => {
      const sum = sums.get(names[i]) as V3;
      const l = Math.hypot(...sum) || 1;
      const n = turn(sum.map((v) => v / l) as V3, part.lean, part.roll);
      const q = turn(p, part.lean, part.roll).map((v, k) => v + part.at[k]) as V3;
      // How much of the room does this point see?
      let open = 1;
      for (const [d, much] of [
        [0.02, 0.9],
        [0.05, 0.75],
        [0.11, 0.6],
        [0.22, 0.42],
        [0.4, 0.22],
      ]) {
        const s = q.map((v, k) => v + n[k] * d) as V3;
        const free = Math.min(near(parts, s), s[1] + 0.02);
        open -= (much * Math.max(0, d - free)) / d / 2.2;
      }
      data.push(...q, ...n, ...extra[i], Math.max(0.05, open));
    });
    for (const t of tris) index.push(start + t);
  });
  return { data: new Float32Array(data), index: new Uint32Array(index) };
}

/** The same boxes for the shader that works out the shadows. */
export const boxes = (parts: Part[]) => ({
  a: parts.flatMap((p) => [...p.at, p.r]),
  b: parts.flatMap((p) => [...p.half, p.lean ?? 0]),
  n: parts.length,
});
