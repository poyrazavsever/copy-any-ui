/*
 * How far a watch gains or loses, worked out from taps. The wearer taps whenever the seconds hand
 * passes a five second mark. A line through all taps is far steadier than the first and last alone.
 */

export const MARK = 5;
export type Tap = { mark: number; at: number };

/** Adds a tap at `at` seconds, or returns undefined if it cannot belong to a mark. */
export function addTap(taps: Tap[], at: number): Tap[] | undefined {
  if (!taps.length) return [{ mark: 0, at }];
  const passed = (at - taps[0].at) / MARK;
  const mark = Math.round(passed);
  if (mark <= taps[taps.length - 1].mark || Math.abs(passed - mark) * MARK > 0.8) return undefined;
  return [...taps, { mark, at }];
}

/** Seconds gained a day, and how sure that is (two standard errors). */
export function rateOf(taps: Tap[]) {
  const n = taps.length;
  if (n < 5) return undefined;
  const mx = taps.reduce((sum, t) => sum + t.at, 0) / n;
  const my = taps.reduce((sum, t) => sum + t.mark * MARK, 0) / n;
  let [sxx, sxy] = [0, 0];
  for (const t of taps) {
    sxx += (t.at - mx) ** 2;
    sxy += (t.at - mx) * (t.mark * MARK - my);
  }
  const slope = sxy / sxx;
  const rest = taps.reduce((sum, t) => sum + (t.mark * MARK - my - slope * (t.at - mx)) ** 2, 0);
  const error = Math.sqrt(rest / (n - 2) / sxx);
  return { perDay: (slope - 1) * 86400, doubt: Math.max(1, 2 * error * 86400) };
}
