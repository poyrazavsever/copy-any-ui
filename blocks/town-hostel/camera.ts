/** A view of the drawing: the point in the middle and how much of it is seen across. */
export type View = [x: number, y: number, width: number];

const CURVE = 1.35;

/**
 * The gentle way from one view to another: it draws back a little when the target is far,
 * so a flight from room to room shows some of the house on the way.
 */
export function flight(from: View, to: View) {
  const [x0, y0, w0] = from;
  const [x1, y1, w1] = to;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const d = Math.hypot(dx, dy);

  if (d < 0.5) {
    const length = Math.abs(Math.log(w1 / w0)) / CURVE;
    const at = (t: number): View => [x0 + dx * t, y0 + dy * t, w0 * (w1 / w0) ** t];
    return { length, at };
  }

  const c2 = CURVE * CURVE;
  const c4 = c2 * c2;
  const b0 = (w1 * w1 - w0 * w0 + c4 * d * d) / (2 * w0 * c2 * d);
  const b1 = (w1 * w1 - w0 * w0 - c4 * d * d) / (2 * w1 * c2 * d);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
  const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
  const length = (r1 - r0) / CURVE;

  const at = (t: number): View => {
    const s = t * length;
    const along = (w0 / (c2 * d)) * (Math.cosh(r0) * Math.tanh(CURVE * s + r0) - Math.sinh(r0));
    return [x0 + along * dx, y0 + along * dy, (w0 * Math.cosh(r0)) / Math.cosh(CURVE * s + r0)];
  };
  return { length, at };
}

/** Starts at once and lands softly, so a changed mind never feels stuck. */
export const glide = (t: number) => 1 - (1 - t) ** 3 * (1 + 3 * t);
