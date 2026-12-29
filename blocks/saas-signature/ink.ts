/** Everything is measured in thousandths of the pad's width, so a signature fits any screen. */
export type Point = { x: number; y: number; t: number };
/** One touch of the nib: place, width, and the moment it was written. */
export type Dab = { x: number; y: number; w: number; t: number };

const STEP = 3;
const SOAK = 250;
const DRY = 1300;

/** Turns shaky pointer positions into a smooth line that is thin when fast and thick when slow. */
export function ink(raw: Point[], pen: number): Dab[] {
  let points = raw.filter((p, i) => {
    const before = raw[i - 1];
    return !before || Math.hypot(p.x - before.x, p.y - before.y) > 0.8;
  });
  if (points.length < 2) {
    const p = raw[0];
    return p ? [{ ...p, w: pen * 1.5 }] : [];
  }
  for (let pass = 0; pass < 2; pass++) {
    points = points.map((p, i) => {
      const a = points[i - 1];
      const b = points[i + 1];
      return a && b ? { x: (a.x + 2 * p.x + b.x) / 4, y: (a.y + 2 * p.y + b.y) / 4, t: p.t } : p;
    });
  }

  const dabs: Dab[] = [];
  let width = pen;
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const p0 = points[i - 1] ?? p1;
    const p3 = points[i + 2] ?? p2;
    const far = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const speed = far / Math.max(1, p2.t - p1.t);
    const wanted = pen * (1.4 - 0.75 * Math.min(1, speed / 2.2));
    const count = Math.max(1, Math.ceil(far / STEP));
    for (let k = 0; k < count; k++) {
      const u = k / count;
      const bend = (a: number, b: number, c: number, d: number) =>
        0.5 *
        (2 * b +
          (c - a) * u +
          (2 * a - 5 * b + 4 * c - d) * u * u +
          (3 * b - a - 3 * c + d) * u * u * u);
      width += (wanted - width) * 0.12;
      dabs.push({
        x: bend(p0.x, p1.x, p2.x, p3.x),
        y: bend(p0.y, p1.y, p2.y, p3.y),
        w: width,
        t: p1.t + (p2.t - p1.t) * u,
      });
    }
  }
  const last = points[points.length - 1];
  dabs.push({ ...last, w: width });
  // The nib lands and lifts: both ends run thin.
  return dabs.map((d, i) => ({
    ...d,
    w: d.w * Math.min(1, 0.45 + i / 10, 0.3 + (dabs.length - 1 - i) / 18),
  }));
}

export function lengthOf(dabs: Dab[]) {
  let sum = 0;
  for (let i = 1; i < dabs.length; i++)
    sum += Math.hypot(dabs[i].x - dabs[i - 1].x, dabs[i].y - dabs[i - 1].y);
  return sum;
}

/** Gives every dab a new moment, in ms from zero: one even hand, however hesitant the first try. */
export function retime(strokes: Dab[][]) {
  const wanted = strokes.map((s) => Math.min(1500, Math.max(140, lengthOf(s) * 0.95)));
  const sum = wanted.reduce((a, b) => a + b, 0);
  const scale = Math.min(1, 2300 / Math.max(1, sum));
  let at = 120;
  const timed = strokes.map((stroke, i) => {
    const long = wanted[i] * scale;
    const n = Math.max(1, stroke.length - 1);
    const out = stroke.map((d, k) => {
      const f = k / n;
      return { ...d, t: at + long * (0.5 * f + (0.5 * Math.acos(1 - 2 * f)) / Math.PI) };
    });
    at += long + 90 * scale;
    return out;
  });
  return { strokes: timed, end: at };
}

/** 1 is wet, 0 is dry. */
export function wetness(age: number) {
  const f = Math.min(1, Math.max(0, (age - SOAK) / DRY));
  return 1 - f * f * (3 - 2 * f);
}

export const DRY_AFTER = SOAK + DRY;

/** The finished signature as one filled outline, for the signed copy. */
export function outline(strokes: Dab[][]) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  const n = (v: number) => v.toFixed(1);
  const d = strokes
    .map((stroke) => {
      for (const p of stroke) {
        x0 = Math.min(x0, p.x - p.w);
        y0 = Math.min(y0, p.y - p.w);
        x1 = Math.max(x1, p.x + p.w);
        y1 = Math.max(y1, p.y + p.w);
      }
      if (stroke.length < 3) {
        const { x, y, w } = stroke[0];
        const r = n(w / 2);
        return `M${n(x - w / 2)} ${n(y)}a${r} ${r} 0 1 0 ${n(w)} 0a${r} ${r} 0 1 0 ${n(-w)} 0Z`;
      }
      const left: string[] = [];
      const right: string[] = [];
      stroke.forEach((p, i) => {
        const a = stroke[i - 1] ?? p;
        const b = stroke[i + 1] ?? p;
        const far = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const nx = (-(b.y - a.y) / far) * (p.w / 2);
        const ny = ((b.x - a.x) / far) * (p.w / 2);
        left.push(`${n(p.x + nx)} ${n(p.y + ny)}`);
        right.unshift(`${n(p.x - nx)} ${n(p.y - ny)}`);
      });
      return `M${left.join("L")}L${right.join("L")}Z`;
    })
    .join("");
  return { d, box: `${n(x0)} ${n(y0)} ${n(x1 - x0)} ${n(y1 - y0)}` };
}
