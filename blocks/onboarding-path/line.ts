export type Pt = { x: number; y: number };
/** One thing the line runs through, and the way it is facing when it gets there and leaves. */
type Piece = Pt[];

export const COUNT = 420;

const minus = (a: Pt, b: Pt) => ({ x: a.x - b.x, y: a.y - b.y });
const unit = (v: Pt) => {
  const l = Math.hypot(v.x, v.y) || 1;
  return { x: v.x / l, y: v.y / l };
};

export const centre = (el: Element, origin: DOMRect): Pt => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2 - origin.left, y: r.top + r.height / 2 - origin.top };
};

/** The stroke of a drawing, as points on the page. */
export function trace(path: SVGPathElement, origin: DOMRect): Piece {
  const total = path.getTotalLength();
  const m = path.getScreenCTM();
  if (!m) return [];
  return Array.from({ length: 90 }, (_, i) => {
    const p = path.getPointAtLength((i / 89) * total);
    return {
      x: p.x * m.a + p.y * m.c + m.e - origin.left,
      y: p.x * m.b + p.y * m.d + m.f - origin.top,
    };
  });
}

/** A small turn that comes in from the right and leaves to the right, one step lower. */
const curl = (x: number, y: number, size: number): Piece =>
  Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI;
    return { x: x - Math.sin(a) * size, y: y - size - Math.cos(a) * size };
  });

/** Along the slider to the knob and once around it. */
export function slide(input: HTMLElement, share: number, origin: DOMRect): Piece {
  const r = input.getBoundingClientRect();
  const knob = r.height / 2;
  const y = r.top + r.height / 2 - origin.top;
  const x = r.left - origin.left + knob + share * (r.width - knob * 2);
  const ring = knob + 7;
  const from = r.left - origin.left;
  const way = Array.from({ length: 12 }, (_, i) => ({ x: from + ((x - ring - from) * i) / 12, y }));
  const around = Array.from({ length: 40 }, (_, i) => {
    const a = Math.PI + (i / 39) * Math.PI * 2.5;
    return { x: x + Math.cos(a) * ring, y: y - Math.sin(a) * -ring };
  });
  return [...curl(from, y, 24), ...way, ...around];
}

export function underline(input: HTMLElement, origin: DOMRect): Piece {
  const r = input.getBoundingClientRect();
  const y = r.bottom - origin.top;
  const from = r.left - origin.left;
  const under = Array.from({ length: 24 }, (_, i) => ({ x: from + (r.width * i) / 23, y }));
  return [...curl(from, y, 24), ...under];
}

function bend(from: Pt, out: Pt, to: Pt, into: Pt): Pt[] {
  const reach = Math.hypot(to.x - from.x, to.y - from.y) * 0.5;
  const a = { x: from.x + out.x * reach, y: from.y + out.y * reach };
  const b = { x: to.x - into.x * reach, y: to.y - into.y * reach };
  return Array.from({ length: 40 }, (_, i) => {
    const t = i / 39;
    const u = 1 - t;
    const mix = (p: "x" | "y") =>
      u * u * u * from[p] + 3 * u * u * t * a[p] + 3 * u * t * t * b[p] + t * t * t * to[p];
    return { x: mix("x"), y: mix("y") };
  });
}

const lengths = (points: Pt[]) => {
  const at = [0];
  for (let i = 1; i < points.length; i++) {
    const d = minus(points[i], points[i - 1]);
    at.push(at[i - 1] + Math.hypot(d.x, d.y));
  }
  return at;
};

/** The same line with its points at equal distances. */
export function even(points: Pt[]): { points: Pt[]; length: number } {
  const at = lengths(points);
  const length = at[at.length - 1];
  let i = 1;
  return {
    length,
    points: Array.from({ length: COUNT }, (_, n) => {
      const want = (n / (COUNT - 1)) * length;
      while (i < at.length - 1 && at[i] < want) i++;
      const f = Math.min(1, Math.max(0, (want - at[i - 1]) / (at[i] - at[i - 1] || 1)));
      return {
        x: points[i - 1].x + (points[i].x - points[i - 1].x) * f,
        y: points[i - 1].y + (points[i].y - points[i - 1].y) * f,
      };
    }),
  };
}

/** From one dot down through the pieces and up into the next one, or off where the last piece ends. */
export function route(from: Pt, pieces: Piece[], to: Pt | null): Pt[] {
  const all: Pt[] = [];
  let here = from;
  let way: Pt = { x: 0, y: 1 };
  for (const piece of pieces) {
    all.push(...bend(here, way, piece[0], unit(minus(piece[2], piece[0]))), ...piece);
    here = piece[piece.length - 1];
    way = unit(minus(here, piece[piece.length - 3]));
  }
  if (to) all.push(...bend(here, way, to, { x: 0, y: -1 }));
  return all;
}

export const straight = (a: Pt, b: Pt): Pt[] =>
  Array.from({ length: COUNT }, (_, i) => ({
    x: a.x + ((b.x - a.x) * i) / (COUNT - 1),
    y: a.y + ((b.y - a.y) * i) / (COUNT - 1),
  }));

export const draw = (points: Pt[]) =>
  points.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("");
