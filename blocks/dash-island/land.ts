/**
 * The island as numbers. `land.webp` keeps the height in two channels (a coarse and a fine one) and
 * the water that runs over the ground in the third. The coast is where the height is zero: the
 * triangles are cut there and a wall is hung from the edge, so the island is a slice.
 */

export const WIDE = 640;
export const HIGH = 400;
/** One unit on the ground is 200 cells and 10 km; a height of one is 1,200 m. */
export const CELL = 1 / 200;
export const RISE = 0.31;
export const SLAB = 0.085;

const X0 = (-WIDE / 2 + 0.5) * CELL;
const Z0 = (-HIGH / 2 + 0.5) * CELL;

export type Land = {
  height: Float32Array;
  /** normal x, normal z, open sky, water */
  skin: Uint8Array;
  shade: Uint8Array;
  ground: Float32Array;
  index: Uint32Array;
  wall: Float32Array;
};

export const heightAt = (h: Float32Array, x: number, z: number) => {
  const u = Math.min(WIDE - 2, Math.max(0, (x - X0) / CELL));
  const v = Math.min(HIGH - 2, Math.max(0, (z - Z0) / CELL));
  const i = Math.floor(u);
  const j = Math.floor(v);
  const f = u - i;
  const g = v - j;
  const q = j * WIDE + i;
  return (
    (h[q] * (1 - f) + h[q + 1] * f) * (1 - g) + (h[q + WIDE] * (1 - f) + h[q + WIDE + 1] * f) * g
  );
};

/** Box blur, three times over: close to a soft round one. */
function blur(from: Float32Array, w: number, h: number, r: number) {
  let a = Float32Array.from(from);
  let b = new Float32Array(a.length);
  const run = (count: number, step: number, lines: number, jump: number) => {
    for (let l = 0; l < lines; l++) {
      const o = l * jump;
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += a[o + Math.min(count - 1, Math.max(0, i)) * step];
      for (let i = 0; i < count; i++) {
        b[o + i * step] = sum / (2 * r + 1);
        sum += a[o + Math.min(count - 1, i + r + 1) * step] - a[o + Math.max(0, i - r) * step];
      }
    }
    [a, b] = [b, a];
  };
  for (let k = 0; k < 3; k++) {
    run(w, 1, h, w);
    run(h, w, w, 1);
  }
  return a;
}

async function read(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const c = document.createElement("canvas");
  c.width = WIDE;
  c.height = HIGH;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("no canvas");
  ctx.drawImage(image, 0, 0);
  return ctx.getImageData(0, 0, WIDE, HIGH).data;
}

export async function loadLand(src: string): Promise<Land> {
  const px = await read(src);
  const n = WIDE * HIGH;
  const height = new Float32Array(n);
  for (let q = 0; q < n; q++)
    height[q] = (px[q * 4] * 16 + px[q * 4 + 1] / 17) / 4095 - 0.05 || 0.00001;

  const dry = height.map((h) => Math.max(0, h));
  const near = blur(dry, WIDE, HIGH, 3);
  const far = blur(dry, WIDE, HIGH, 12);
  const skin = new Uint8Array(n * 4);
  for (let q = 0; q < n; q++) {
    const i = q % WIDE;
    const l = dry[i ? q - 1 : q];
    const r = dry[i < WIDE - 1 ? q + 1 : q];
    const t = dry[q >= WIDE ? q - WIDE : q];
    const b = dry[q < n - WIDE ? q + WIDE : q];
    const nx = ((l - r) * RISE) / (2 * CELL);
    const nz = ((t - b) * RISE) / (2 * CELL);
    const k = 1 / Math.hypot(nx, nz, 1);
    const pit = (near[q] - dry[q]) * 13 + (far[q] - dry[q]) * 3.2;
    skin[q * 4] = 128 + nx * k * 127;
    skin[q * 4 + 1] = 128 + nz * k * 127;
    skin[q * 4 + 2] = 255 * Math.min(1, Math.max(0, 0.72 - pit));
    skin[q * 4 + 3] = px[q * 4 + 2];
  }

  // The shadow on the page below is the outline, very soft.
  const soft = blur(
    height.map((h) => (h > 0 ? 1 : 0)),
    WIDE,
    HIGH,
    9,
  );
  const shade = new Uint8Array(n);
  for (let q = 0; q < n; q++) shade[q] = soft[q] * 255;

  return { height, skin, shade, ...cut(height) };
}

/** Triangles above the sea, and a wall below every cut edge. */
function cut(h: Float32Array) {
  const at: number[] = [];
  const index: number[] = [];
  const wall: number[] = [];
  const own = new Int32Array(h.length).fill(-1);
  const add = (x: number, y: number, z: number) => at.push(x, y, z) / 3 - 1;
  const corner = (q: number) => {
    if (own[q] < 0) own[q] = add(X0 + (q % WIDE) * CELL, h[q], Z0 + Math.floor(q / WIDE) * CELL);
    return own[q];
  };
  const shore = (a: number, b: number) => {
    const f = h[a] / (h[a] - h[b]);
    const ax = a % WIDE;
    const az = Math.floor(a / WIDE);
    return add(
      X0 + (ax + ((b % WIDE) - ax) * f) * CELL,
      0,
      Z0 + (az + (Math.floor(b / WIDE) - az) * f) * CELL,
    );
  };
  const hang = (a: number, b: number) => {
    const [ax, az, bx, bz] = [at[a * 3], at[a * 3 + 2], at[b * 3], at[b * 3 + 2]];
    const l = Math.hypot(bx - ax, bz - az) || 1;
    const n = [(az - bz) / l, (bx - ax) / l];
    for (const [x, z, y] of [
      [ax, az, 0],
      [bx, bz, 0],
      [ax, az, 1],
      [ax, az, 1],
      [bx, bz, 0],
      [bx, bz, 1],
    ])
      wall.push(x, y, z, n[0], n[1]);
  };
  const tri = (a: number, b: number, c: number) => {
    const up = [a, b, c].filter((q) => h[q] > 0).length;
    if (!up) return;
    if (up === 3) {
      index.push(corner(a), corner(b), corner(c));
      return;
    }
    // Turn it until the odd one out comes first.
    const odd = up === 1;
    while (h[a] > 0 !== odd) [a, b, c] = [b, c, a];
    const p = shore(a, b);
    const q = shore(a, c);
    if (odd) {
      index.push(corner(a), p, q);
      hang(q, p);
    } else {
      index.push(p, corner(b), corner(c), p, corner(c), q);
      hang(p, q);
    }
  };
  for (let j = 0; j < HIGH - 1; j++)
    for (let i = 0; i < WIDE - 1; i++) {
      const q = j * WIDE + i;
      tri(q, q + WIDE, q + 1);
      tri(q + 1, q + WIDE, q + WIDE + 1);
    }
  return {
    ground: new Float32Array(at),
    index: new Uint32Array(index),
    wall: new Float32Array(wall),
  };
}

/** A tile of tree tops: which way each crown leans, how high it is, and a cloudy noise. */
export function woods(size = 256) {
  let seed = 11;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const top = new Float32Array(size * size);
  for (let k = 0; k < 1500; k++) {
    const x = next() * size;
    const y = next() * size;
    const r = 3.2 + next() * 4.6;
    const tall = 0.55 + next() * 0.45;
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++) {
        const d = Math.hypot(i - x, j - y) / r;
        if (d >= 1) continue;
        const q = ((j + size) % size) * size + ((i + size) % size);
        top[q] = Math.max(top[q], tall * Math.sqrt(1 - d * d));
      }
  }
  const cloud = new Float32Array(size * size);
  for (let oct = 4, amp = 0.5; oct <= 64; oct *= 2, amp *= 0.55) {
    const grid = Array.from({ length: oct * oct }, next);
    for (let q = 0; q < cloud.length; q++) {
      const u = ((q % size) / size) * oct;
      const v = (Math.floor(q / size) / size) * oct;
      const [i, j] = [Math.floor(u), Math.floor(v)];
      const f = (u - i) * (u - i) * (3 - 2 * (u - i));
      const g = (v - j) * (v - j) * (3 - 2 * (v - j));
      const p = (a: number, b: number) => grid[((j + b) % oct) * oct + ((i + a) % oct)];
      cloud[q] +=
        amp * ((p(0, 0) * (1 - f) + p(1, 0) * f) * (1 - g) + (p(0, 1) * (1 - f) + p(1, 1) * f) * g);
    }
  }
  const out = new Uint8Array(size * size * 4);
  for (let q = 0; q < top.length; q++) {
    const i = q % size;
    const row = q - i;
    const dx = top[row + ((i + 1) % size)] - top[row + ((i + size - 1) % size)];
    const dy = top[(q + size) % top.length] - top[(q - size + top.length) % top.length];
    out[q * 4] = 128 - Math.max(-1, Math.min(1, dx)) * 127;
    out[q * 4 + 1] = 128 - Math.max(-1, Math.min(1, dy)) * 127;
    out[q * 4 + 2] = top[q] * 255;
    out[q * 4 + 3] = Math.min(255, cloud[q] * 230);
  }
  return out;
}
