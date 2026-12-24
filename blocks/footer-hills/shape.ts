/* The three hills, as heights above the bottom edge. One unit is the width of a wide footer. */

type Points = [x: number, height: number][];

export const hills: { crest: Points; near: number }[] = [
  {
    near: 0,
    crest: [
      [-0.05, 0.12],
      [0.03, 0.166],
      [0.12, 0.19],
      [0.2, 0.198],
      [0.28, 0.186],
      [0.37, 0.155],
      [0.5, 0.12],
      [0.7, 0.145],
      [0.78, 0.17],
      [0.86, 0.182],
      [0.94, 0.172],
      [1.05, 0.15],
    ],
  },
  {
    near: 0.45,
    crest: [
      [-0.05, 0.187],
      [0.08, 0.176],
      [0.2, 0.162],
      [0.3, 0.158],
      [0.38, 0.166],
      [0.46, 0.184],
      [0.54, 0.192],
      [0.63, 0.187],
      [0.76, 0.17],
      [0.9, 0.149],
      [1.05, 0.13],
    ],
  },
  {
    near: 1,
    crest: [
      [-0.05, -0.012],
      [0.08, 0.018],
      [0.2, 0.04],
      [0.32, 0.05],
      [0.46, 0.044],
      [0.6, 0.026],
      [0.74, 0.002],
      [0.9, -0.03],
      [1.05, -0.05],
    ],
  },
];

/** A smooth line through the points. */
export function crest(points: Points, x: number) {
  let i = 0;
  while (i < points.length - 2 && points[i + 1][0] < x) i++;
  const p = (k: number) => points[Math.max(0, Math.min(points.length - 1, k))];
  const [x1, y1] = p(i);
  const [x2, y2] = p(i + 1);
  const t = Math.max(0, Math.min(1, (x - x1) / (x2 - x1)));
  const m1 = ((y2 - p(i - 1)[1]) / (x2 - p(i - 1)[0])) * (x2 - x1);
  const m2 = ((p(i + 2)[1] - y1) / (p(i + 2)[0] - x1)) * (x2 - x1);
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * y1 + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * y2 + (t3 - t2) * m2
  );
}

/** The same outline as an SVG path, 1000 wide and 200 high, shown until the grass has grown. */
export const outline = (points: Points) =>
  `M0 200${Array.from({ length: 41 }, (_, i) => `L${i * 25} ${(200 - crest(points, i / 40) * 1000).toFixed(1)}`).join("")}L1000 200Z`;
