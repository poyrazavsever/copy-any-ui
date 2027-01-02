/** Slopes for a smooth line through the hours that never dips below or climbs above them. */
export function slopesOf(points: number[]) {
  const step = (i: number) => (points[i + 1] ?? 0) - (points[i] ?? 0);
  return points.map((_, i) => {
    if (i === 0 || i === points.length - 1) return 0;
    const [before, after] = [step(i - 1), step(i)];
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
}

/** How high the line is at any moment between the hours. */
export function heightAt(at: number, points: number[], slopes: number[]) {
  "worklet";
  const last = points.length - 1;
  const spot = Math.min(last, Math.max(0, at));
  const i = Math.min(last - 1, Math.floor(spot));
  const t = spot - i;
  const [t2, t3] = [t * t, t * t * t];
  return (
    (2 * t3 - 3 * t2 + 1) * (points[i] ?? 0) +
    (t3 - 2 * t2 + t) * (slopes[i] ?? 0) +
    (3 * t2 - 2 * t3) * (points[i + 1] ?? 0) +
    (t3 - t2) * (slopes[i + 1] ?? 0)
  );
}
