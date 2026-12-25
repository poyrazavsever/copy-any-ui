/** A ticket is 300 by 470, the perforation runs across at 350. All outlines are made here. */
export const W = 300;
export const H = 470;
export const CUT = 350;

export const hash = (a: number, b: number) => {
  let n = Math.imul(a + 1013, 374761393) + Math.imul(b + 77, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
const wander = (seed: number, side: number, t: number) => {
  const i = Math.floor(t);
  const u = t - i;
  const k = u * u * (3 - 2 * u);
  return hash(seed + side * 31, i) * (1 - k) + hash(seed + side * 31, i + 1) * k - 0.5;
};

/** The line along which the two halves part. Both use the same points, so they always fit. */
export const tooth = (i: number, seed: number) =>
  (i % 2 ? 2.4 : -2.4) + (hash(seed, i + 500) - 0.5) * 3.4;
const TEETH = 40;

/**
 * One half of a ticket. rough 1 is a hand-torn scrap, rough 0 is cut clean.
 * inset pulls the printed colour back, so that the white core of the paper shows along a tear.
 */
export function outline(half: "main" | "stub", seed: number, rough: number, inset: number) {
  const points: string[] = [];
  const top = half === "main" ? 0 : CUT;
  const bottom = half === "main" ? CUT : H;
  const put = (x: number, y: number) => points.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  const off = (side: number, at: number) =>
    rough * (wander(seed, side, at / 62) * 22 + wander(seed, side + 8, at / 11) * 9) +
    rough * inset;
  const cut = (forward: boolean) => {
    for (let n = 0; n <= TEETH; n++) {
      const i = forward ? n : TEETH - n;
      const x = (i / TEETH) * W;
      const end = i === 0 ? off(3, CUT) : i === TEETH ? -off(1, CUT) : 0;
      put(x + end, CUT + (i === 0 || i === TEETH ? 0 : tooth(i, 3)));
    }
  };
  if (half === "main") for (let x = 0; x <= W; x += 10) put(x, off(0, x) + rough * 3);
  else cut(true);
  for (let y = top + 8; y <= bottom - 8; y += 9) put(W - off(1, y) - rough * 3, y);
  if (half === "main") cut(false);
  else for (let x = W; x >= 0; x -= 10) put(x, H - off(2, x) - rough * 3);
  for (let y = bottom - 8; y >= top + 8; y -= 9) put(off(3, y) + rough * 3, y);
  return `M${points.join("L")}Z`;
}

/** The bare fibres on the part that is already torn, from one side up to p. */
export function fibres(p: number, from: "left" | "right") {
  if (p <= 0) return "";
  const n = Math.round(p * TEETH);
  const points: string[] = [];
  for (let k = 0; k <= n; k++) {
    const i = from === "left" ? k : TEETH - k;
    points.push(
      `${((i / TEETH) * W).toFixed(1)} ${(CUT + (i % TEETH ? tooth(i, 3) : 0)).toFixed(1)}`,
    );
  }
  return `M${points.join("L")}`;
}
