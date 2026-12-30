export type Run = {
  place: string;
  /** Every kilometre with the seconds it took; the last one may be a part. */
  splits: { km: number; seconds: number }[];
  /** The way on the map: across and down, in any unit. */
  route: [number, number][];
};

export type Point = { x: number; y: number };

export const distanceOf = (run: Run) => run.splits.reduce((sum, split) => sum + split.km, 0);

/** Which split a distance falls in, the time run until there, and that split's pace. */
export function at(run: Run, km: number) {
  let left = km;
  let seconds = 0;
  for (const [index, split] of run.splits.entries()) {
    const last = index === run.splits.length - 1;
    if (left <= split.km + 0.0001 || last) {
      const pace = split.seconds / split.km;
      return { number: index + 1, seconds: seconds + left * pace, pace };
    }
    left -= split.km;
    seconds += split.seconds;
  }
  return { number: 1, seconds: 0, pace: 0 };
}

/** 2475 seconds as 41:15. */
export function clock(seconds: number) {
  const whole = Math.round(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/** A smooth line along the route's points (a B-spline, so no kinks), as points the same distance apart. */
export function smooth(route: [number, number][], count: number): Point[] {
  const fine: Point[] = [];
  const spot = (i: number) => route[Math.min(Math.max(i, 0), route.length - 1)] ?? [0, 0];
  for (let i = 0; i < route.length - 1; i++) {
    const [a, b, c, d] = [spot(i - 1), spot(i), spot(i + 1), spot(i + 2)];
    for (let step = 0; step < 24; step++) {
      const t = step / 24;
      const mix = (n: 0 | 1) =>
        ((1 - t) ** 3 * a[n] +
          (3 * t ** 3 - 6 * t ** 2 + 4) * b[n] +
          (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) * c[n] +
          t ** 3 * d[n]) /
        6;
      fine.push({ x: mix(0), y: mix(1) });
    }
  }
  const [x, y] = spot(route.length - 1);
  fine.push({ x, y });

  const far = [0];
  for (let i = 1; i < fine.length; i++) {
    const [from, to] = [fine[i - 1], fine[i]];
    if (from && to) far.push((far[i - 1] ?? 0) + Math.hypot(to.x - from.x, to.y - from.y));
  }
  const total = far[far.length - 1] ?? 0;
  let next = 1;
  return Array.from({ length: count }, (_, i) => {
    const wanted = (total * i) / (count - 1);
    while (next < fine.length - 1 && (far[next] ?? 0) < wanted) next++;
    const [from, to] = [fine[next - 1] ?? { x, y }, fine[next] ?? { x, y }];
    const start = far[next - 1] ?? 0;
    const part = (wanted - start) / ((far[next] ?? 0) - start || 1);
    return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part };
  });
}
