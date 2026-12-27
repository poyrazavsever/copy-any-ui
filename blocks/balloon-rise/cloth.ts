/* The balloon as triangles: cloth, basket, ropes, crew and flame in one list. */

export const HIGH = 21.4;
export const FOOT = 6.3;

/** Half the width of the cloth at a height of 0 (mouth) to 1 (crown), in metres. */
export function girth(up: number) {
  const t = Math.min(1, Math.max(0, up));
  if (t > 0.58) return 9 * Math.sqrt(Math.max(0, 1 - ((t - 0.58) / 0.42) ** 2.15));
  const u = t / 0.58;
  return 1.9 + 7.1 * Math.sin((Math.PI / 2) * u) ** 1.12;
}

/** Ten numbers a corner: place, normal, then round, up, part and paint. */
export function balloonMesh() {
  const out: number[] = [];
  const [round, tall] = [96, 40];
  type Corner = number[];
  const corner = (i: number, j: number): Corner => {
    const a = (i / round) * Math.PI * 2;
    // Rings lie closer together at the crown, where it bends most.
    const up = 1 - (1 - j / tall) ** 1.5;
    const puff = 1 + 0.028 * Math.abs(Math.sin(a * 12)) * Math.sin(Math.PI * Math.min(1, up * 1.1));
    const r = girth(up) * puff;
    const slope = (girth(up + 0.004) - girth(up - 0.004)) / (0.008 * HIGH);
    const long = Math.hypot(1, slope) || 1;
    const top = up > 0.995;
    return [
      Math.cos(a) * r,
      FOOT + up * HIGH,
      Math.sin(a) * r,
      top ? 0 : Math.cos(a) / long,
      top ? 1 : -slope / long,
      top ? 0 : Math.sin(a) / long,
      a,
      up,
      0,
      0,
    ];
  };
  for (let j = 0; j < tall; j++)
    for (let i = 0; i < round; i++) {
      const [a, b, c, d] = [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)];
      out.push(...a, ...b, ...c, ...a, ...c, ...d);
    }

  const box = (c: number[], s: number[], paint: number, taper = 1) => {
    for (const axis of [0, 1, 2])
      for (const sign of [-1, 1]) {
        const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
        const n = [0, 0, 0];
        n[axis] = sign;
        const q = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([a, b]) => {
          const p = [0, 0, 0];
          p[axis] = sign;
          p[u] = a;
          p[v] = b;
          const k = p[1] < 0 ? taper : 1;
          return [
            c[0] + p[0] * s[0] * k,
            c[1] + p[1] * s[1],
            c[2] + p[2] * s[2] * k,
            ...n,
            (p[0] + p[2]) / 2,
            (p[1] + 1) / 2,
            1,
            paint,
          ];
        });
        out.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]);
      }
  };
  box([0, 0.85, 0], [1.75, 0.85, 1.25], 0, 0.86);
  box([0, 1.76, 0], [1.88, 0.14, 1.38], 1);
  for (const [x, z, paint] of [
    [-1.05, 0.5, 1],
    [0, -0.4, 2],
    [1, 0.45, 3],
  ]) {
    box([x, 2.2, z], [0.34, 0.5, 0.26], paint);
    box([x, 2.98, z], [0.2, 0.24, 0.2], 4);
  }
  box([0, 4.15, 0], [0.7, 0.1, 0.45], 1);
  for (const x of [-0.38, 0.38]) box([x, 4.4, 0], [0.16, 0.24, 0.16], 1);
  // Ropes: thin flat strips from the rim to the mouth.
  for (const [x, z] of [
    [-1.7, 1.2],
    [1.7, 1.2],
    [-1.7, -1.2],
    [1.7, -1.2],
  ]) {
    const w = 0.055;
    const [tx, tz] = [x * 0.98, z * 0.98];
    const p = (a: number, y: number, b: number) => [a, y, b, 0, 0.4, 1, 0, 0, 1, 1];
    const [a, b] = [p(x - w, 1.85, z), p(x + w, 1.85, z)];
    const [c, d] = [p(tx + w, FOOT + 0.35, tz), p(tx - w, FOOT + 0.35, tz)];
    out.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  const solid = out.length / 10;
  // The flame faces you.
  for (let i = 0; i < 12; i++) {
    const at = (s: number, k: number) => {
      const up = (i + k) / 12;
      const w = 0.85 * Math.sin(Math.PI * Math.min(1, 0.16 + up * 0.84)) ** 0.8;
      return [s * w, 4.6 + up * 6.8, 0.1, 0, 0, 1, s, up, 2, 0];
    };
    const [a, b, c, d] = [at(-1, 0), at(1, 0), at(1, 1), at(-1, 1)];
    const m = at(0, 0);
    const n = at(0, 1);
    out.push(...a, ...m, ...n, ...a, ...n, ...d, ...m, ...b, ...c, ...m, ...c, ...n);
  }
  return { corners: new Float32Array(out), solid, all: out.length / 10 };
}
