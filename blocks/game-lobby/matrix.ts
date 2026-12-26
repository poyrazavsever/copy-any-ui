export type Mat = Float32Array;

/** a after b. */
export function multiply(a: Mat, b: Mat): Mat {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 4; k++) o[c * 4 + r] += a[r + k * 4] * b[c * 4 + k];
  return o;
}

export const chain = (...all: Mat[]): Mat => all.reduce(multiply);

export const shift = (x: number, y: number, z: number): Mat =>
  new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);

export const grow = (x: number, y: number, z: number): Mat =>
  new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);

export function turnY(a: number): Mat {
  const [s, c] = [Math.sin(a), Math.cos(a)];
  return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
}

export function turnZ(a: number): Mat {
  const [s, c] = [Math.sin(a), Math.cos(a)];
  return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

/** A camera at height `high`, `far` in front, that looks at the axis at height `at`. */
export function camera(high: number, far: number, at: number): Mat {
  const a = Math.atan2(high - at, far);
  const [s, c] = [Math.sin(a), Math.cos(a)];
  const tilt = new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
  return multiply(tilt, shift(0, -high, -far));
}

/** `tall` is the half height seen at distance 1; `cx`, `cy` move the middle, in half screens. */
export function lens(tall: number, aspect: number, cx: number, cy: number): Mat {
  const [n, f] = [2, 40];
  const o = new Float32Array(16);
  o[0] = 1 / (tall * aspect);
  o[5] = 1 / tall;
  o[8] = -cx;
  o[9] = -cy;
  o[10] = (f + n) / (n - f);
  o[11] = -1;
  o[14] = (2 * f * n) / (n - f);
  return o;
}

export function project(m: Mat, x: number, y: number, z: number) {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [
    (m[0] * x + m[4] * y + m[8] * z + m[12]) / w,
    (m[1] * x + m[5] * y + m[9] * z + m[13]) / w,
  ] as const;
}

/** "#rrggbb" to linear light. */
export function linear(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.trim().slice(1), 16);
  return [16, 8, 0].map((s) => (((n >> s) & 255) / 255) ** 2.2) as [number, number, number];
}
