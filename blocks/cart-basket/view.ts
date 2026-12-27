/* One fixed view, a little from above. Lengths are in basket radii, the ground is y = 0. */

const TILT = (31 * Math.PI) / 180;
const FAR = 7;
const LOOK = 0.78;
const [S, C] = [Math.sin(TILT), Math.cos(TILT)];
export const EYE: [number, number, number] = [0, LOOK + FAR * S, FAR * C];
/** How many radii fit across the square box, and how much sky the canvas has above it. */
const ACROSS = 3.05;
export const SKY = 0.45;

/** `side` is the width of the square box the basket stands in. */
export function makeView(side: number) {
  const zoom = (side * FAR) / ACROSS;
  const [w, h] = [side, side * (1 + SKY)];
  const [mx, my] = [side / 2, side * (SKY + 0.545)];
  const matrix = new Float32Array(16);
  const depth = [0, -S, -C, EYE[1] * S + EYE[2] * C];
  const up = [0, C, -S, -EYE[1] * C + EYE[2] * S];
  const [near, back] = [3, 12];
  const rows = [
    [(2 * zoom) / w, 0, 0, 0].map((v, i) => v + ((2 * mx) / w - 1) * depth[i]),
    up.map((v, i) => ((2 * zoom) / h) * v + (1 - (2 * my) / h) * depth[i]),
    depth.map(
      (v, i) =>
        ((back + near) / (back - near)) * v - (i === 3 ? (2 * back * near) / (back - near) : 0),
    ),
    depth,
  ];
  rows.forEach((r, i) => {
    r.forEach((v, j) => {
      matrix[j * 4 + i] = v;
    });
  });
  return {
    w,
    h,
    zoom,
    matrix,
    project(x: number, y: number, z: number) {
      const d = depth[0] * x + depth[1] * y + depth[2] * z + depth[3];
      return {
        x: mx + (x / d) * zoom,
        y: my - ((up[1] * y + up[2] * z + up[3]) / d) * zoom,
        k: zoom / d,
      };
    },
  };
}
export type View = ReturnType<typeof makeView>;
