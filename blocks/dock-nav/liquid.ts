/** Small helpers that write liquid outlines as SVG path data. Every shape runs clockwise. */

type Circle = { x: number; y: number; r: number };

const f = (v: number) => v.toFixed(2);

export function pill(l: number, r: number, cy: number, h: number) {
  const k = Math.min(h, r - l) / 2;
  return `M${f(l + k)} ${f(cy - k)}H${f(r - k)}A${f(k)} ${f(k)} 0 0 1 ${f(r - k)} ${f(cy + k)}H${f(l + k)}A${f(k)} ${f(k)} 0 0 1 ${f(l + k)} ${f(cy - k)}Z`;
}

export function disc({ x, y, r }: Circle) {
  if (r < 0.5) return "";
  return `M${f(x - r)} ${f(y)}A${f(r)} ${f(r)} 0 1 1 ${f(x + r)} ${f(y)}A${f(r)} ${f(r)} 0 1 1 ${f(x - r)} ${f(y)}Z`;
}

/**
 * The bridge of liquid between two circles. It thins as they part and snaps once the gap is wider
 * than `reach` (in radii of the smaller one). Same construction as the classic metaball.
 */
export function neck(a: Circle, b: Circle, reach = 0.9) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  const small = Math.min(a.r, b.r);
  const gap = d - a.r - b.r;
  if (small < 2 || gap > small * reach || d <= Math.abs(a.r - b.r) + 0.5) return "";

  let u1 = 0;
  let u2 = 0;
  if (d < a.r + b.r) {
    u1 = Math.acos((a.r * a.r + d * d - b.r * b.r) / (2 * a.r * d));
    u2 = Math.acos((b.r * b.r + d * d - a.r * a.r) / (2 * b.r * d));
  }
  const v = 0.5 * (1 - Math.max(0, gap) / (small * reach)) + 0.06;
  const base = Math.atan2(dy, dx);
  const spread = Math.acos((a.r - b.r) / d);
  const a1 = u1 + (spread - u1) * v;
  const a2 = Math.PI - u2 - (Math.PI - u2 - spread) * v;
  const at = (c: Circle, angle: number) => ({
    x: c.x + Math.cos(angle) * c.r,
    y: c.y + Math.sin(angle) * c.r,
    angle,
  });
  const p1 = at(a, base - a1);
  const p2 = at(a, base + a1);
  const p3 = at(b, base - a2);
  const p4 = at(b, base + a2);
  const span = Math.hypot(p1.x - p3.x, p1.y - p3.y);
  const pull = Math.min(v * 2.4, span / (a.r + b.r)) * Math.min(1, (d * 2) / (a.r + b.r));
  const ha = a.r * pull;
  const hb = b.r * pull;
  const q = Math.PI / 2;
  const h = (p: { x: number; y: number }, angle: number, len: number) =>
    `${f(p.x + Math.cos(angle) * len)} ${f(p.y + Math.sin(angle) * len)}`;
  return (
    `M${f(p1.x)} ${f(p1.y)}C${h(p1, p1.angle + q, ha)} ${h(p3, p3.angle - q, hb)} ${f(p3.x)} ${f(p3.y)}` +
    `L${f(p4.x)} ${f(p4.y)}C${h(p4, p4.angle + q, hb)} ${h(p2, p2.angle - q, ha)} ${f(p2.x)} ${f(p2.y)}Z`
  );
}

/** A drop lying between l and r with its own height at each end and a waist in the middle. */
export function drop(l: number, r: number, cy: number, hl: number, hr: number, waist: number) {
  const w = r - l;
  const a = Math.min(hl, w / 2);
  const b = Math.min(hr, w / 2);
  const x1 = l + a;
  const x2 = r - b;
  const m = (x1 + x2) / 2;
  const c = Math.max(0, (x2 - x1) * 0.25);
  return (
    `M${f(x1)} ${f(cy - hl)}C${f(x1 + c)} ${f(cy - hl)} ${f(m - c)} ${f(cy - waist)} ${f(m)} ${f(cy - waist)}` +
    `S${f(x2 - c)} ${f(cy - hr)} ${f(x2)} ${f(cy - hr)}A${f(b)} ${f(hr)} 0 0 1 ${f(x2)} ${f(cy + hr)}` +
    `C${f(x2 - c)} ${f(cy + hr)} ${f(m + c)} ${f(cy + waist)} ${f(m)} ${f(cy + waist)}` +
    `S${f(x1 + c)} ${f(cy + hl)} ${f(x1)} ${f(cy + hl)}A${f(a)} ${f(hl)} 0 0 1 ${f(x1)} ${f(cy - hl)}Z`
  );
}

export type Spring = { x: number; v: number; to: number };

export function tick(p: Spring, stiffness: number, damping: number, dt: number) {
  p.v += ((p.to - p.x) * stiffness - p.v * damping) * dt;
  p.x += p.v * dt;
}

export const still = (p: Spring, e = 0.05) => Math.abs(p.to - p.x) < e && Math.abs(p.v) < e * 20;
