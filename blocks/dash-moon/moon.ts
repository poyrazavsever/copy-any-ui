/*
 * The Moon as a lit ball. The seas and the larger craters sit roughly where they are; the light
 * comes from the side the Sun is on that evening, so rims catch it along the edge of the shadow.
 */

/** x, y, half width, half height, depth: the dark seas, north up. */
const SEAS = [
  [-0.27, -0.52, 0.3, 0.26, 1],
  [0.3, -0.45, 0.19, 0.17, 1],
  [0.47, -0.14, 0.25, 0.2, 1],
  [0.79, -0.29, 0.1, 0.13, 1],
  [0.76, 0.06, 0.12, 0.2, 0.8],
  [0.55, 0.25, 0.12, 0.13, 0.8],
  [-0.62, -0.2, 0.25, 0.42, 0.8],
  [-0.2, 0.33, 0.25, 0.2, 0.75],
  [-0.6, 0.42, 0.13, 0.13, 0.9],
  [-0.33, 0.06, 0.26, 0.17, 0.6],
  [0, -0.8, 0.45, 0.06, 0.6],
  [0.06, -0.12, 0.13, 0.12, 0.5],
];

/** x, y, radius, brightness of the rays. */
const CRATERS = [
  [-0.14, 0.68, 0.055, 1],
  [-0.33, -0.16, 0.055, 0.5],
  [-0.6, -0.14, 0.035, 0.5],
  [-0.11, -0.78, 0.055, 0],
  [-0.68, -0.4, 0.03, 0.6],
  [-0.03, 0.16, 0.08, 0],
  [-0.05, 0.27, 0.06, 0],
  [0.4, 0.2, 0.06, 0],
  [-0.12, 0.86, 0.09, 0],
  [0.36, 0.72, 0.05, 0],
];

export function moonPainter(canvas: HTMLCanvasElement, dark: number[], light: number[]) {
  const size = canvas.width;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const picture = ctx.createImageData(size, size);

  // The same small craters every time.
  let seed = 7;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const pits = [...CRATERS];
  for (let i = 0; i < 150; i++) {
    const r = Math.sqrt(next()) * 0.97;
    const a = next() * Math.PI * 2;
    pits.push([r * Math.cos(a), r * Math.sin(a), 0.01 + next() ** 4 * 0.05, 0]);
  }

  const height = new Float32Array(size * size);
  const tone = new Float32Array(size * size).fill(1);
  const at = (i: number) => ((i + 0.5) / size) * 2 - 1;

  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = at(i);
      const y = at(j);
      if (x * x + y * y > 1) continue;
      let sea = 0;
      for (const [cx, cy, w, h, deep] of SEAS) {
        const wave =
          0.13 * Math.sin(9 * x + 5 * y + cx * 9) + 0.1 * Math.sin(14 * y - 8 * x + cy * 7);
        const d = Math.hypot((x - cx) / w, (y - cy) / h) + wave;
        sea = Math.max(sea, deep * Math.min(1, Math.max(0, (1.2 - d) * 2.1)));
      }
      let t = 1 - sea * 0.34;
      for (const [cx, cy, r, ray] of CRATERS) {
        if (!ray) continue;
        const d = Math.hypot(x - cx, y - cy);
        const a = Math.atan2(y - cy, x - cx);
        const spokes = Math.max(0, Math.sin(a * 7 + cx * 30) * Math.sin(a * 4 + 1) + 0.25);
        t += (ray *
          (0.16 * spokes * Math.exp(-d * 3.4) + 0.2 * Math.exp(-((d / r) ** 2)))) as number;
      }
      const k = j * size + i;
      tone[k] = Math.min(1.04, t);
      height[k] = (1 - sea) * 0.004 * (Math.sin(23 * x + 11 * y) * Math.sin(19 * y - 7 * x));
    }

  for (const [cx, cy, r] of pits) {
    // Craters near the limb are seen from the side.
    const from = Math.hypot(cx, cy);
    const squash = Math.max(0.25, Math.sqrt(Math.max(0, 1 - from * from)));
    const ux = from ? cx / from : 1;
    const uy = from ? cy / from : 0;
    const reach = r * 1.7;
    const lo = (v: number) => Math.max(0, Math.floor(((v - reach + 1) / 2) * size));
    const hi = (v: number) => Math.min(size - 1, Math.ceil(((v + reach + 1) / 2) * size));
    for (let j = lo(cy); j <= hi(cy); j++)
      for (let i = lo(cx); i <= hi(cx); i++) {
        const dx = at(i) - cx;
        const dy = at(j) - cy;
        const out = (dx * ux + dy * uy) / squash;
        const side = dy * ux - dx * uy;
        const d = Math.hypot(out, side) / r;
        if (d > 1.7) continue;
        const rim = Math.exp(-(((d - 1) / 0.22) ** 2)) * 0.32;
        const bowl = d < 1 ? (d * d - 1) * 0.55 : 0;
        height[j * size + i] += (rim + bowl) * r * 0.3;
      }
  }

  const side = new Float32Array(size * size);
  const front = new Float32Array(size * size);
  const normals = new Float32Array(size * size * 3);
  const edge = new Float32Array(size * size);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const k = j * size + i;
      const x = at(i);
      const y = at(j);
      const r = Math.hypot(x, y);
      edge[k] = Math.min(1, Math.max(0, ((1 - r) * size) / 2 + 0.5));
      if (!edge[k]) continue;
      const step = size / 4;
      const gx = r < 0.985 ? (height[k + 1] - height[k - 1]) * step : 0;
      const gy = r < 0.985 ? (height[k + size] - height[k - size]) * step : 0;
      const z = Math.sqrt(Math.max(0, 1 - r * r));
      const nx = x - gx;
      const ny = y - gy;
      const len = Math.hypot(nx, ny, z) || 1;
      side[k] = x * 0.95 + y * 0.31;
      front[k] = z;
      normals.set([nx / len, ny / len, z / len], k * 3);
    }

  /** `age` in degrees: 0 new, 180 full. */
  return (age: number) => {
    const a = (age * Math.PI) / 180;
    // The lit side leans a little, as it does in an evening sky.
    const lx = Math.sin(a) * 0.95;
    const ly = Math.sin(a) * 0.31;
    const lz = -Math.cos(a);
    const { data } = picture;
    for (let k = 0; k < edge.length; k++) {
      const o = k * 4;
      if (!edge[k]) continue;
      const lit = normals[k * 3] * lx + normals[k * 3 + 1] * ly + normals[k * 3 + 2] * lz;
      // Past the edge of the night nothing catches light, however it is tilted.
      const plain = side[k] * Math.sin(a) + front[k] * lz;
      const day = Math.min(1, Math.max(0, (plain + 0.05) / 0.12));
      const t = Math.min(1, Math.max(0, (lit + 0.015) / 0.42)) * day;
      const glow = 0.035 + 0.05 * (tone[k] - 0.6);
      const b = Math.min(1, glow + t * (2 - t) * tone[k] * 0.98);
      data[o] = dark[0] + (light[0] - dark[0]) * b;
      data[o + 1] = dark[1] + (light[1] - dark[1]) * b;
      data[o + 2] = dark[2] + (light[2] - dark[2]) * b;
      data[o + 3] = edge[k] * 255;
    }
    ctx.putImageData(picture, 0, 0);
  };
}
