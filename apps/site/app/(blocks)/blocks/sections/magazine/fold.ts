/**
 * Paper folding in the plane. A sheet lies with its spine on x = 0 and its free edge on x = w.
 * One corner is moved to `p`; the crease is the line halfway between the corner and `p`.
 */
export type Pt = { x: number; y: number };

export type Fold = {
  /** Part of the sheet still lying flat, and the part that has been folded over. */
  flat: Pt[];
  over: Pt[];
  /** A point on the crease, and the direction from the spine towards the free corner. */
  mid: Pt;
  n: Pt;
  /** How far the corner has travelled. */
  far: number;
};

/** The spine holds the paper: the corner can not get further from it than the sheet allows. */
export function tether(p: Pt, w: number, h: number, cy: number): Pt {
  let { x, y } = p;
  const diag = Math.hypot(w, h);
  for (let i = 0; i < 3; i++)
    for (const [sy, r] of [
      [cy, w],
      [h - cy, diag],
    ]) {
      const d = Math.hypot(x, y - sy);
      if (d > r) {
        x = (x * r) / d;
        y = sy + ((y - sy) * r) / d;
      }
    }
  return { x, y };
}

function cut(poly: Pt[], side: (q: Pt) => number): Pt[] {
  const out: Pt[] = [];
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    const da = side(a);
    const db = side(b);
    if (da <= 0) out.push(a);
    if (da < 0 !== db < 0 && da !== db) {
      const t = da / (da - db);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  });
  return out;
}

export function fold(p: Pt, w: number, h: number, cy: number): Fold | null {
  const dx = w - p.x;
  const dy = cy - p.y;
  const far = Math.hypot(dx, dy);
  if (far < 0.6) return null;
  const n = { x: dx / far, y: dy / far };
  const mid = { x: (w + p.x) / 2, y: (cy + p.y) / 2 };
  const side = (q: Pt) => (q.x - mid.x) * n.x + (q.y - mid.y) * n.y;
  const sheet = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];
  return { flat: cut(sheet, side), over: cut(sheet, (q) => -side(q)), mid, n, far };
}

export const mirror = (q: Pt, f: Fold): Pt => {
  const k = 2 * ((q.x - f.mid.x) * f.n.x + (q.y - f.mid.y) * f.n.y);
  return { x: q.x - k * f.n.x, y: q.y - k * f.n.y };
};

/**
 * A gradient that runs across a w by h box from the crease. `at` is a point on the crease and `g`
 * the unit direction to shade towards, both in the box's own pixels.
 */
export function shade(at: Pt, g: Pt, w: number, h: number, stops: [px: number, alpha: number][]) {
  const len = Math.abs(w * g.x) + Math.abs(h * g.y);
  const zero = (at.x - w / 2) * g.x + (at.y - h / 2) * g.y + len / 2;
  const list = stops.map(
    ([px, a]) => `rgb(var(--sec-shade) / ${a.toFixed(3)}) ${(zero + px).toFixed(1)}px`,
  );
  return `linear-gradient(${Math.atan2(g.x, -g.y).toFixed(4)}rad, ${list.join(", ")})`;
}
