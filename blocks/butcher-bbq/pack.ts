import type { Line, Shape } from "./food";

/** Width and height of each drawing, in grill units (the grate is 690 across). */
export const SIZE: Record<Shape, [number, number]> = {
  sausage: [128, 46],
  merguez: [120, 34],
  burger: [92, 92],
  drumstick: [130, 68],
  thigh: [108, 84],
  chop: [122, 80],
  steak: [136, 82],
  skewer: [172, 42],
  mushroom: [84, 84],
  corn: [112, 50],
  pepper: [92, 80],
};

export type Placed = { key: string; line: Line; x: number; y: number; turn: number };

const RADIUS = 326;
const round = (n: number) => Math.round(n * 10) / 10;

/** Lays the pieces in rows inside the circle. Null when they do not fit at this scale. */
function rows(shapes: Shape[], k: number, top: number) {
  const out: { x: number; y: number }[] = [];
  const gap = 12 * k;
  let y = top;
  let i = 0;
  while (i < shapes.length) {
    let tall = 0;
    let wide = 0;
    let room = 0;
    let n = 0;
    while (i + n < shapes.length) {
      const [w, h] = SIZE[shapes[i + n]];
      const nextTall = Math.max(tall, h * k);
      const far = Math.max(Math.abs(y), Math.abs(y + nextTall));
      const nextRoom = far < RADIUS ? 2 * Math.sqrt(RADIUS * RADIUS - far * far) : 0;
      const nextWide = wide + (n ? gap : 0) + w * k;
      if (nextWide > nextRoom) break;
      tall = nextTall;
      wide = nextWide;
      room = nextRoom;
      n++;
    }
    if (!n) return null;
    const air = Math.min(26 * k, (room - wide) / (n + 1));
    let x = -(wide + air * (n - 1)) / 2;
    for (let j = 0; j < n; j++) {
      const w = SIZE[shapes[i + j]][0] * k;
      out.push({ x: x + w / 2, y: y + tall / 2 });
      x += w + gap + air;
    }
    i += n;
    y += tall + gap;
  }
  return { out, bottom: y - gap };
}

/** The largest scale at which everything lies on the grate, centred. */
export function pack(lines: Line[]): { scale: number; pieces: Placed[] } {
  const list = lines.flatMap((line) =>
    Array.from({ length: line.pieces }, (_, i) => ({ key: `${line.food.id}-${i}`, line, i })),
  );
  const shapes = list.map((p) => p.line.food.shape);
  for (let k = 1.4; k > 0.3; k -= 0.02) {
    let best: { x: number; y: number }[] | undefined;
    let off = 16;
    for (let top = -RADIUS + 10; top < 0; top += 6) {
      const r = rows(shapes, k, top);
      if (r && Math.abs(top + r.bottom) < off) {
        off = Math.abs(top + r.bottom);
        best = r.out;
      }
    }
    if (best) {
      const spots = best;
      return {
        scale: Math.round(k * 100) / 100,
        pieces: list.map(({ key, line, i }, n) => ({
          key,
          line,
          x: round(spots[n].x),
          y: round(spots[n].y),
          turn: ((i * 37 + n * 11) % 11) - 5,
        })),
      };
    }
  }
  return { scale: 0.3, pieces: [] };
}
