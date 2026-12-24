/** One point of a brush stroke: place, half the width of the brush, and when it was laid down. */
export type Dab = { x: number; y: number; r: number; t: number };

/** The drawing below is this wide and this high. */
export const SHEET = { w: 1150, h: 560 };

/* "Juno" in one go. Each point: x, y, and how wide the brush is pressed there. */
const hand = [
  [92, 160, 58],
  [128, 114, 70],
  [205, 88, 78],
  [300, 78, 84],
  [340, 100, 90],
  [326, 188, 96],
  [298, 308, 100],
  [262, 420, 98],
  [196, 494, 82],
  [122, 492, 66],
  [92, 446, 54],
  [134, 392, 44],
  [230, 348, 40],
  [340, 293, 40],
  [424, 222, 58],
  [434, 213, 72],
  [424, 270, 84],
  [404, 344, 88],
  [424, 400, 78],
  [482, 388, 54],
  [536, 308, 48],
  [576, 220, 66],
  [580, 214, 72],
  [568, 288, 84],
  [546, 400, 80],
  [552, 404, 60],
  [590, 318, 46],
  [652, 226, 62],
  [704, 224, 82],
  [706, 298, 88],
  [688, 370, 84],
  [712, 412, 70],
  [766, 384, 48],
  [810, 304, 48],
  [862, 226, 66],
  [930, 220, 80],
  [968, 280, 86],
  [940, 368, 84],
  [874, 408, 76],
  [818, 368, 70],
  [816, 292, 62],
  [868, 234, 48],
  [950, 226, 40],
  [1028, 210, 38],
  [1088, 166, 36],
];

const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);

/** A smooth line through the points (centripetal Catmull-Rom, so tight turns make no loops). */
function smooth(points: number[][], steps: number) {
  const last = points.length - 1;
  const p = [mix(points[1], points[0], 2), ...points, mix(points[last - 1], points[last], 2)];
  const out: number[][] = [];
  for (let i = 1; i <= last; i++) {
    const [a, b, c, d] = p.slice(i - 1, i + 3);
    const gap = (m: number[], n: number[]) =>
      Math.sqrt(Math.hypot(m[0] - n[0], m[1] - n[1])) || 1e-6;
    const t1 = gap(a, b);
    const t2 = t1 + gap(b, c);
    const t3 = t2 + gap(c, d);
    for (let s = 0; s < steps; s++) {
      const t = t1 + ((t2 - t1) * s) / steps;
      const ab = mix(a, b, t / t1);
      const bc = mix(b, c, (t - t1) / (t2 - t1));
      const cd = mix(c, d, (t - t2) / (t3 - t2));
      out.push(mix(mix(ab, bc, t / t2), mix(bc, cd, (t - t1) / (t3 - t1)), (t - t1) / (t2 - t1)));
    }
  }
  out.push(points[last]);
  return out;
}

/** The name, with the time in seconds at which the brush gets to each point. */
export function writeName(steps = 14): Dab[] {
  const line = smooth(hand, steps);
  let t = 0;
  const all = line.map(([x, y, w], i) => {
    if (i) {
      const [px, py] = line[i - 1];
      const [qx, qy] = line[Math.max(0, i - 6)];
      const [nx, ny] = line[Math.min(line.length - 1, i + 6)];
      const before = Math.atan2(y - qy, x - qx);
      const after = Math.atan2(ny - y, nx - x);
      const bend = Math.abs(Math.atan2(Math.sin(after - before), Math.cos(after - before)));
      // Heavy and turning is slow, light and straight is quick.
      const speed = (1 + (100 - w) / 70) / (1 + bend * 1.1);
      t += Math.hypot(x - px, y - py) / speed;
    }
    return { x, y, r: w / 2, t };
  });
  const whole = 2.35 / t;
  return all.map((d) => ({ ...d, t: 0.25 + d.t * whole }));
}
