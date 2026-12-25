/** The folder is drawn on 800 units of width. On phones it stands upright and is much taller. */
export const WIDE = { w: 800, h: 540 };
export const TALL = { w: 800, h: 860 };
type Size = { w: number; h: number };

/** Rounds the corners of a polygon. Each point is x, y and the radius of its corner. */
function round(points: [number, number, number][]) {
  let d = "";
  points.forEach(([x, y, r], i) => {
    const [ax, ay] = points[(i + points.length - 1) % points.length];
    const [bx, by] = points[(i + 1) % points.length];
    const toward = (tx: number, ty: number) => {
      const l = Math.hypot(tx - x, ty - y);
      const k = Math.min(r, l / 2) / l;
      return `${(x + (tx - x) * k).toFixed(1)} ${(y + (ty - y) * k).toFixed(1)}`;
    };
    d += `${i ? "L" : "M"}${toward(ax, ay)}Q${x} ${y} ${toward(bx, by)}`;
  });
  return `${d}Z`;
}

/** The back: a tab on the left that steps down to the body. */
export const back = ({ w, h }: Size) =>
  round([
    [1, 1, 26],
    [252, 1, 30],
    [300, 52, 30],
    [w - 1, 52, 26],
    [w - 1, h - 1, 14],
    [1, h - 1, 14],
  ]);

/** The front: lower than the back, with a round cut for the thumb. */
export const FRONT = 118;
export function front({ w, h }: Size) {
  const [top, x, r] = [FRONT, w - 176, 54];
  return `M1 ${top + 24}Q1 ${top} 25 ${top}H${x - r - 22}Q${x - r} ${top} ${x - r + 3} ${top + 17}A${r} ${r} 0 0 0 ${x + r - 3} ${top + 17}Q${x + r} ${top} ${x + r + 22} ${top}H${w - 25}Q${w - 1} ${top} ${w - 1} ${top + 24}V${h - 15}Q${w - 1} ${h - 1} ${w - 15} ${h - 1}H15Q1 ${h - 1} 1 ${h - 15}Z`;
}
