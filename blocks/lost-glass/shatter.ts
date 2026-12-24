/** Geometry of the pane. Every piece is convex, so cutting pieces with pieces stays simple. */
export type P = [number, number];
export type Piece = P[];
export type Crack = P[];

export const seeded = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

/** Keeps the part of the polygon where nx·x + ny·y ≤ d. */
function half(poly: Piece, nx: number, ny: number, d: number): Piece {
  const out: Piece = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const da = a[0] * nx + a[1] * ny - d;
    const db = b[0] * nx + b[1] * ny - d;
    if (da <= 0) out.push(a);
    if (da < 0 !== db < 0 && da !== db) {
      const t = da / (da - db);
      if (t > 1e-6 && t < 1 - 1e-6) out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

/** Cuts along the line from a to b and keeps the side where `keep` lies. */
function side(poly: Piece, a: P, b: P, keep: P) {
  let nx = b[1] - a[1];
  let ny = a[0] - b[0];
  const d = a[0] * nx + a[1] * ny;
  if (keep[0] * nx + keep[1] * ny > d) {
    nx = -nx;
    ny = -ny;
    return half(poly, nx, ny, -d);
  }
  return half(poly, nx, ny, d);
}

export const middle = (poly: Piece): P => {
  let x = 0;
  let y = 0;
  let area = 0;
  for (let i = 0; i < poly.length; i++) {
    const [ax, ay] = poly[i];
    const [bx, by] = poly[(i + 1) % poly.length];
    const c = ax * by - bx * ay;
    area += c;
    x += (ax + bx) * c;
    y += (ay + by) * c;
  }
  return Math.abs(area) < 1e-6 ? poly[0] : [x / area / 3, y / area / 3];
};

export const areaOf = (poly: Piece) => {
  let area = 0;
  for (let i = 0; i < poly.length; i++) {
    const [ax, ay] = poly[i];
    const [bx, by] = poly[(i + 1) % poly.length];
    area += ax * by - bx * ay;
  }
  return Math.abs(area) / 2;
};

const inside = (poly: Piece, x: number, y: number, slack = 0) => {
  let sign = 0;
  for (let i = 0; i < poly.length; i++) {
    const [ax, ay] = poly[i];
    const [bx, by] = poly[(i + 1) % poly.length];
    const c = ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / (Math.hypot(bx - ax, by - ay) || 1);
    if (Math.abs(c) <= slack) continue;
    if (sign && c > 0 !== sign > 0) return false;
    sign = c;
  }
  return true;
};

export type Hole = { x: number; y: number; rx: number; ry: number };

/**
 * The edge of the hole the page starts with, clockwise from the upper left: angle, distance as a
 * share of the radius and, where a crack leaves, how far it runs and how wide it opens.
 */
const rim: [angle: number, far: number, run?: number, gap?: number][] = [
  [-118, 1.02, 2.2, 17],
  [-104, 0.93],
  [-91, 0.97, 1.8, 13],
  [-77, 1.0],
  [-61, 1.17],
  [-55, 0.98],
  [-38, 1.07, 0.46, 15],
  [-23, 0.94],
  [-9, 0.98, 0.7, 17],
  [5, 1.07],
  [12, 1.05],
  [24, 1.0, 0.42, 14],
  [39, 0.97],
  [53, 1.0],
  [69, 1.02, 0.95, 14],
  [79, 1.12],
  [87, 1.02],
  [101, 1.01, 1.0, 17],
  [117, 1.06],
  [127, 0.95],
  [146, 1.0, 0.56, 15],
  [160, 1.07],
  [174, 1.02, 1.05, 24],
  [189, 0.93],
  [204, 1.02, 0.7, 20],
  [221, 0.97],
  [231, 1.08],
];

/** The pane as it hangs there at the start: a ring of pieces around the hole. */
export function brokenPane(w: number, h: number, hole: Hole): Piece[] {
  const c: P = [hole.x, hole.y];
  const at = (angle: number, far: number): P => {
    const a = (angle * Math.PI) / 180;
    return [c[0] + Math.cos(a) * hole.rx * far, c[1] + Math.sin(a) * hole.ry * far];
  };
  const small = Math.min(1, hole.rx / 300);
  // On a phone the hole is nearly as wide as the pane: short cracks, or they cut the header.
  const reach = hole.rx * 2 > w * 0.8 ? 0.16 : 1;
  return rim
    .map(([angle, far, run = 0, gap = 0], i) => {
      const [toAngle, toFar, toRun = 0, toGap = 0] = rim[(i + 1) % rim.length];
      const end = toAngle < angle ? toAngle + 360 : toAngle;
      const inner = at((angle + end) / 2, 1);
      const shift = (p: P, q: number, a: number): P => {
        const t = (a * Math.PI) / 180;
        return [p[0] - Math.sin(t) * q * small, p[1] + Math.cos(t) * q * small];
      };
      const a = shift(at(angle, far), gap / 2, angle);
      const b = shift(at(toAngle, toFar), -toGap / 2, toAngle);
      const far2 = at((angle + end) / 2, 4);
      let piece: Piece = [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ];
      piece = side(piece, a, at(angle, run ? far + run * reach : far + 1), inner);
      piece = side(piece, b, at(toAngle, toRun ? toFar + toRun * reach : toFar + 1), inner);
      return side(piece, a, b, far2);
    })
    .filter((p) => p.length > 2);
}

/** Voronoi cells around the place that was hit: small in the middle, longer further out. */
function cells(x: number, y: number, r: number, rnd: () => number) {
  const sites: { p: P; ring: number }[] = [];
  const rings: [far: number, count: number][] = [
    [0.05, 1],
    [0.2, 5],
    [0.42, 8],
    [0.68, 10],
    [0.98, 12],
    [1.4, 12],
  ];
  rings.forEach(([far, count], ring) => {
    const turn = rnd() * 7;
    for (let i = 0; i < count; i++) {
      const a = turn + ((i + (rnd() - 0.5) * 0.62) / count) * Math.PI * 2;
      const d = far * r * (0.86 + rnd() * 0.3);
      sites.push({ p: [x + Math.cos(a) * d, y + Math.sin(a) * d], ring });
    }
  });
  return sites.map(({ p, ring }, i) => {
    let cell: Piece = [
      [x - 9999, y - 9999],
      [x + 9999, y - 9999],
      [x + 9999, y + 9999],
      [x - 9999, y + 9999],
    ];
    sites.forEach(({ p: q }, j) => {
      if (i === j) return;
      const nx = q[0] - p[0];
      const ny = q[1] - p[1];
      cell = half(cell, nx, ny, (q[0] ** 2 + q[1] ** 2 - p[0] ** 2 - p[1] ** 2) / 2);
    });
    return { cell, ring };
  });
}

function meet(a: Piece, b: Piece): Piece {
  let out = a;
  const c = middle(b);
  for (let i = 0; i < b.length && out.length > 2; i++)
    out = side(out, b[i], b[(i + 1) % b.length], c);
  return out;
}

/** Pieces that no longer hang on the frame, not even through their neighbours. */
function loose(pieces: Piece[], w: number, h: number) {
  const q = Math.max(9, Math.min(w, h) / 60);
  const cols = Math.ceil(w / q);
  const rows = Math.ceil(h / q);
  const glass = new Uint8Array(cols * rows);
  for (const piece of pieces) {
    const xs = piece.map((p) => p[0]);
    const ys = piece.map((p) => p[1]);
    for (
      let j = Math.max(0, Math.floor(Math.min(...ys) / q));
      j <= Math.min(rows - 1, Math.max(...ys) / q);
      j++
    )
      for (
        let i = Math.max(0, Math.floor(Math.min(...xs) / q));
        i <= Math.min(cols - 1, Math.max(...xs) / q);
        i++
      )
        if (!glass[j * cols + i] && inside(piece, (i + 0.5) * q, (j + 0.5) * q))
          glass[j * cols + i] = 1;
  }
  const queue: number[] = [];
  const hold = (n: number) => {
    if (glass[n] === 1) {
      glass[n] = 2;
      queue.push(n);
    }
  };
  for (let i = 0; i < cols; i++) {
    hold(i);
    hold((rows - 1) * cols + i);
  }
  for (let j = 0; j < rows; j++) {
    hold(j * cols);
    hold(j * cols + cols - 1);
  }
  while (queue.length) {
    const n = queue.pop() as number;
    if (n % cols) hold(n - 1);
    if (n % cols < cols - 1) hold(n + 1);
    if (n >= cols) hold(n - cols);
    if (n < cols * (rows - 1)) hold(n + cols);
  }
  return pieces.map((piece) => {
    const [x, y] = middle(piece);
    const i = Math.max(0, Math.min(cols - 1, Math.floor(x / q)));
    const j = Math.max(0, Math.min(rows - 1, Math.floor(y / q)));
    return glass[j * cols + i] !== 2;
  });
}

export function strike(
  pieces: Piece[],
  x: number,
  y: number,
  r: number,
  w: number,
  h: number,
  rnd: () => number,
) {
  const kept: Piece[] = [];
  const fallen: Piece[] = [];
  const parts = cells(x, y, r, rnd).map((c) => ({
    ...c,
    gone: c.ring < 4 || (c.ring === 4 && rnd() < 0.34),
  }));
  for (const piece of pieces) {
    const near = piece.some(([px, py]) => Math.hypot(px - x, py - y) < r * 1.3);
    if (!near && !inside(piece, x, y) && !touches(piece, x, y, r * 1.3)) {
      kept.push(piece);
      continue;
    }
    for (const { cell, gone } of parts) {
      const part = meet(piece, cell);
      if (part.length < 3) continue;
      const area = areaOf(part);
      if (area < 2) continue;
      (gone || area < 60 ? fallen : kept).push(part);
    }
  }
  const off = loose(kept, w, h);
  const stay = kept.filter((_, i) => !off[i]);
  fallen.push(...kept.filter((_, i) => off[i]));

  const cracks: Crack[] = [];
  const count = 6 + Math.floor(rnd() * 3);
  const turn = rnd() * 7;
  for (let i = 0; i < count; i++) {
    const a = turn + ((i + (rnd() - 0.5) * 0.5) / count) * Math.PI * 2;
    const to = r * (1.35 + rnd() ** 2 * 1.5);
    const line: Crack = [];
    let bend = a;
    for (let d = r * 0.72; d < to; d += r * 0.3) {
      line.push([x + Math.cos(bend) * d, y + Math.sin(bend) * d]);
      bend += (rnd() - 0.5) * 0.13;
    }
    cracks.push(line);
  }
  return { stay, fallen, cracks };
}

function touches(piece: Piece, x: number, y: number, r: number) {
  return piece.some((a, i) => {
    const b = piece[(i + 1) % piece.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const t = Math.max(
      0,
      Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)),
    );
    return Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y) < r;
  });
}

/** Stretches of edge with no glass behind them. */
export function openEdges(pieces: Piece[], w: number, h: number) {
  const boxes = pieces.map((p) => {
    const xs = p.map((v) => v[0]);
    const ys = p.map((v) => v[1]);
    return [Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2];
  });
  const edges: { a: P; b: P; nx: number; ny: number }[] = [];
  pieces.forEach((piece, k) => {
    const [cx, cy] = middle(piece);
    piece.forEach((a, i) => {
      const b = piece[(i + 1) % piece.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.5) return;
      let nx = (b[1] - a[1]) / len;
      let ny = (a[0] - b[0]) / len;
      if ((a[0] - cx) * nx + (a[1] - cy) * ny < 0) {
        nx = -nx;
        ny = -ny;
      }
      const steps = Math.max(1, Math.round(len / 16));
      let from = -1;
      for (let n = 0; n <= steps; n++) {
        const t = (n + 0.5) / steps;
        const x = a[0] + (b[0] - a[0]) * t + nx * 1.2;
        const y = a[1] + (b[1] - a[1]) * t + ny * 1.2;
        const open =
          n < steps &&
          x > 1.5 &&
          y > 1.5 &&
          x < w - 1.5 &&
          y < h - 1.5 &&
          !pieces.some((other, j) => {
            const o = boxes[j];
            return (
              j !== k && x > o[0] && y > o[1] && x < o[2] && y < o[3] && inside(other, x, y, 0.4)
            );
          });
        if (open && from < 0) from = n;
        if (!open && from >= 0) {
          const cut = (m: number): P => [
            a[0] + ((b[0] - a[0]) * m) / steps,
            a[1] + ((b[1] - a[1]) * m) / steps,
          ];
          edges.push({ a: cut(from), b: cut(n), nx, ny });
          from = -1;
        }
      }
    });
  });
  return edges;
}
