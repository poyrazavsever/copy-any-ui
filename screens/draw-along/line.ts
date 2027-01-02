/** Lines are lists of points on a paper 300 wide. Everything drawn here goes through this file. */
export type Point = readonly [x: number, y: number];

export const gap = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export const lengthOf = (line: Point[]) =>
  line.reduce((sum, point, i) => sum + (i ? gap(line[i - 1], point) : 0), 0);

/** A soft curve through a few points (Catmull-Rom), as many close points. A point given twice is a corner. */
export function curve(line: Point[], parts = 10): Point[] {
  const corner = line.findIndex((point, i) => i > 0 && gap(line[i - 1], point) === 0);
  if (corner > 0) {
    return [...curve(line.slice(0, corner), parts), ...curve(line.slice(corner), parts).slice(1)];
  }
  if (line.length < 3) return line;
  const out: Point[] = [line[0]];
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b, c, d] = [line[i - 1] ?? line[i], line[i], line[i + 1], line[i + 2] ?? line[i + 1]];
    for (let k = 1; k <= parts; k++) {
      const t = k / parts;
      const at = (n: 0 | 1) =>
        0.5 *
        (2 * b[n] +
          (c[n] - a[n]) * t +
          (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t +
          (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t);
      out.push([at(0), at(1)]);
    }
  }
  return out;
}

/** The same line with its points an even distance apart. */
export function even(line: Point[], step: number): Point[] {
  const total = lengthOf(line);
  const count = Math.max(1, Math.round(total / step));
  if (line.length < 2 || total === 0) return line.slice(0, 1);
  const out: Point[] = [line[0]];
  let walked = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const long = gap(a, b);
    while (out.length < count && walked + long >= (out.length * total) / count) {
      const t = long ? ((out.length * total) / count - walked) / long : 0;
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
    walked += long;
  }
  out.push(line[line.length - 1]);
  return out;
}

/** A turn of more than 50 degrees in a few steps is meant: the tip of a beak, the end of a leaf. */
const isCorner = (a: Point, b: Point, c: Point) =>
  (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) < 0.64 * gap(a, b) * gap(b, c);

/** Takes the shake of the finger out of a line and leaves its ends and corners alone. */
export function settle(line: Point[], times = 3): Point[] {
  let now = even(curve(line, 4), 4);
  for (let n = 0; n < times; n++) {
    now = now.map((point, i) => {
      const [a, b] = [now[i - 1], now[i + 1]];
      if (!a || !b || isCorner(now[i - 2] ?? a, point, now[i + 2] ?? b)) return point;
      return [(a[0] + 2 * point[0] + b[0]) / 4, (a[1] + 2 * point[1] + b[1]) / 4];
    });
  }
  return now;
}

/** Points to an svg path: each point bends the line, the middles between points are on it. */
export function toPath(line: Point[]): string {
  const n = (value: number) => Math.round(value * 10) / 10;
  const [first, ...rest] = line;
  if (!first) return "";
  // A tap leaves a dot: a line with no length and a round end.
  if (!rest.length) return `M${n(first[0])} ${n(first[1])}l0.1 0`;
  let d = `M${n(first[0])} ${n(first[1])}`;
  rest.forEach((point, i) => {
    const next = rest[i + 1];
    d += next
      ? `Q${n(point[0])} ${n(point[1])} ${n((point[0] + next[0]) / 2)} ${n((point[1] + next[1]) / 2)}`
      : `L${n(point[0])} ${n(point[1])}`;
  });
  return d;
}

/** How much of a guide the lines went along, 0 to 1. */
export function covered(guide: Point[], lines: Point[][], reach = 22): number {
  const marks = even(guide, 8);
  const near = marks.filter((mark) =>
    lines.some((line) => line.some((point) => gap(mark, point) < reach)),
  );
  return near.length / marks.length;
}

/** A sample line: a guide as an unsure hand would follow it. */
export function byHand(line: Point[], shake: number, seed: number): Point[] {
  return even(line, 4).map(([x, y], i) => [
    x + shake * (Math.sin(i * 0.11 + seed) * 0.7 + Math.sin(i * 0.29 + seed * 2.3) * 0.3),
    y + shake * (Math.cos(i * 0.09 + seed * 1.7) * 0.7 + Math.sin(i * 0.33 + seed) * 0.3),
  ]);
}

/** Part of an oval, angles in turns, clockwise from the right. */
export const arc = (cx: number, cy: number, rx: number, ry: number, from = 0, to = 1): Point[] =>
  Array.from({ length: 49 }, (_, i) => {
    const turn = (from + ((to - from) * i) / 48) * Math.PI * 2;
    return [cx + rx * Math.cos(turn), cy + ry * Math.sin(turn)];
  });
