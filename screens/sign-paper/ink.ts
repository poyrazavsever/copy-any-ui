export type Point = [x: number, y: number];
export type Box = [x: number, y: number, width: number, height: number];
/** The pen between two moments: the last two points and how wide the line is right now. */
export type Pen = { ax: number; ay: number; bx: number; by: number; width: number };

const THIN = 1.5;
const THICK = 6.2;

/** Slow is thick, fast is thin. Speed in points for a second. */
export function widthAt(speed: number, before: number) {
  "worklet";
  const wanted = THIN + (THICK - THIN) / (1 + (speed / 420) ** 1.5);
  // Ink does not jump, so the width follows a little behind.
  return before + (wanted - before) * 0.32;
}

const dot = (x: number, y: number, r: number) => {
  "worklet";
  const [a, b, c] = [x.toFixed(1), y.toFixed(1), r.toFixed(2)];
  return `M${a} ${b}m-${c} 0a${c} ${c} 0 1 1 ${(r * 2).toFixed(2)} 0a${c} ${c} 0 1 1 -${(r * 2).toFixed(2)} 0Z`;
};

export function begin(x: number, y: number): { pen: Pen; path: string } {
  "worklet";
  return { pen: { ax: x, ay: y, bx: x, by: y, width: 3.4 }, path: dot(x, y, 1.9) };
}

/** Draws on to the next point as a soft curve, made of short dabs that touch each other. */
export function draw(pen: Pen, x: number, y: number, speed: number): { pen: Pen; path: string } {
  "worklet";
  const width = widthAt(speed, pen.width);
  const fromX = (pen.ax + pen.bx) / 2;
  const fromY = (pen.ay + pen.by) / 2;
  const toX = (pen.bx + x) / 2;
  const toY = (pen.by + y) / 2;
  const steps = Math.max(2, Math.min(14, Math.ceil(Math.hypot(toX - fromX, toY - fromY) / 3)));
  let path = "";
  let [px, py, pr] = [fromX, fromY, pen.width / 2];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const s = 1 - t;
    const qx = s * s * fromX + 2 * s * t * pen.bx + t * t * toX;
    const qy = s * s * fromY + 2 * s * t * pen.by + t * t * toY;
    const qr = (pen.width + (width - pen.width) * t) / 2;
    const long = Math.hypot(qx - px, qy - py) || 1;
    const nx = -(qy - py) / long;
    const ny = (qx - px) / long;
    // A strip as wide as the pen was at both ends, and a round dab where it arrives.
    path += `M${(px + nx * pr).toFixed(1)} ${(py + ny * pr).toFixed(1)}L${(px - nx * pr).toFixed(1)} ${(py - ny * pr).toFixed(1)}L${(qx - nx * qr).toFixed(1)} ${(qy - ny * qr).toFixed(1)}L${(qx + nx * qr).toFixed(1)} ${(qy + ny * qr).toFixed(1)}Z${dot(qx, qy, qr)}`;
    [px, py, pr] = [qx, qy, qr];
  }
  return { pen: { ax: pen.bx, ay: pen.by, bx: x, by: y, width }, path };
}

/** The box around all strokes, as x, y, width and height, with a little air. */
export function around(strokes: string[]): Box {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const [, x, y] of strokes.join("").matchAll(/M(-?[\d.]+) (-?[\d.]+)/g)) {
    xs.push(Number(x));
    ys.push(Number(y));
  }
  const left = Math.min(...xs) - 5;
  const top = Math.min(...ys) - 5;
  return [left, top, Math.max(...xs) + 5 - left, Math.max(...ys) + 5 - top];
}

/** A whole stroke from a list of points, for the sample hands. */
export function written(points: Point[]) {
  const [first, ...rest] = points;
  if (!first) return "";
  let { pen, path } = begin(first[0], first[1]);
  for (const [x, y] of rest) {
    const next = draw(pen, x, y, Math.hypot(x - pen.bx, y - pen.by) * 22);
    pen = next.pen;
    path += next.path;
  }
  return path + draw(pen, pen.bx, pen.by, 900).path;
}
