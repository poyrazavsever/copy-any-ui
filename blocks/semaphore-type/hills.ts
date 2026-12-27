/** The two hills as heights in percent of the picture, so towers and words can stand on them. */
type Point = [x: number, y: number];

const FAR: Point[] = [
  [0, 40.6],
  [12, 41],
  [26, 41.4],
  [40, 43.6],
  [54, 47],
  [68, 48.5],
  [82, 46.5],
  [100, 41],
];
const NEAR: Point[] = [
  [0, 32],
  [14, 33],
  [30, 31.5],
  [46, 28],
  [60, 27],
  [74, 30],
  [86, 32.5],
  [100, 31],
];

function height(hill: Point[], x: number) {
  let i = 1;
  while (i < hill.length - 1 && hill[i][0] < x) i++;
  const [a, b] = [hill[i - 1], hill[i]];
  const slope = (k: number) => {
    const [p, q] = [hill[Math.max(0, k - 1)], hill[Math.min(hill.length - 1, k + 1)]];
    return (q[1] - p[1]) / (q[0] - p[0]);
  };
  const w = b[0] - a[0];
  const t = Math.max(0, Math.min(1, (x - a[0]) / w));
  return (
    a[1] * (1 + 2 * t) * (1 - t) ** 2 +
    slope(i - 1) * w * t * (1 - t) ** 2 +
    b[1] * t * t * (3 - 2 * t) +
    slope(i) * w * t * t * (t - 1)
  );
}

const round = (n: number) => Math.round(n * 100) / 100;
export const onFar = (x: number) => round(height(FAR, x));
export const onNear = (x: number) => round(height(NEAR, x));

const outline = (y: (x: number) => number) => {
  let d = "M0 100";
  for (let x = 0; x <= 100; x += 2) d += `L${x} ${round(100 - y(x))}`;
  return `${d}L100 100Z`;
};
export const farHill = outline(onFar);
export const nearHill = outline(onNear);
