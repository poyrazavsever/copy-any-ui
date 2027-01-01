import { ROUTES, type Route, type RouteId } from "./data";

/** One sample every 50 metres. */
export const STEP = 0.05;
export type Track = { km: number; heights: number[]; speeds: number[]; hours: number[] };

/** Smooth heights between the given points that never go over a top or under a dip. */
function smooth(points: [number, number][]) {
  const rise = points.slice(1).map(([x, y], i) => {
    const [a, b] = points[i] ?? [0, 0];
    return (y - b) / (x - a);
  });
  const lean = points.map((_, i) => {
    const [a, b] = [rise[i - 1], rise[i]];
    if (a === undefined || b === undefined) return 0;
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (x: number) => {
    const found = points.findIndex(([at]) => at >= x);
    const i = Math.max(1, found < 0 ? points.length - 1 : found);
    const [[x0, y0], [x1, y1]] = [points[i - 1] ?? [0, 0], points[i] ?? [0, 0]];
    const wide = x1 - x0;
    const t = Math.min(1, Math.max(0, (x - x0) / wide));
    const [t2, t3] = [t * t, t * t * t];
    return (
      (2 * t3 - 3 * t2 + 1) * y0 +
      (t3 - 2 * t2 + t) * wide * (lean[i - 1] ?? 0) +
      (3 * t2 - 2 * t3) * y1 +
      (t3 - t2) * wide * (lean[i] ?? 0)
    );
  };
}

/** What a steady rider does on a slope given in percent, in km/h. */
const speedOn = (slope: number) =>
  Math.min(46, Math.max(9, slope > 0 ? 25.5 - slope * 3.2 : 25.5 - slope * 4.2));

const made = Object.fromEntries(
  ROUTES.map((route) => {
    const km = route.heights.at(-1)?.[0] ?? 0;
    const at = smooth(route.heights);
    const count = Math.round(km / STEP);
    const heights = Array.from({ length: count + 1 }, (_, i) => at(i * STEP));
    const speeds = heights.map((high, i) => {
      const slope = ((heights[i + 1] ?? high) - high) / (STEP * 10);
      // Nobody rides quite evenly.
      return speedOn(slope) + Math.sin(i / 4.3) * 0.9;
    });
    const hours = [0];
    for (let i = 1; i <= count; i++)
      hours.push(
        (hours[i - 1] ?? 0) + STEP / ((speeds[i - 1] ?? 25) * 0.5 + (speeds[i] ?? 25) * 0.5),
      );
    return [route.id, { km, heights, speeds, hours }];
  }),
) as Record<RouteId, Track>;

export const trackOf = (id: RouteId) => made[id];
export const routeOf = (id: RouteId) => ROUTES.find((one) => one.id === id) ?? (ROUTES[0] as Route);

const at = (list: number[], km: number) => {
  const spot = Math.max(0, km / STEP);
  const i = Math.min(list.length - 1, Math.floor(spot));
  const from = list[i] ?? 0;
  return from + ((list[i + 1] ?? from) - from) * (spot - i);
};
export const speedAt = (id: RouteId, km: number) => at(made[id].speeds, km);
export const heightAt = (id: RouteId, km: number) => at(made[id].heights, km);

/** Everything about a ride up to a kilometre. Mean speed is distance by time, so they always agree. */
export function sumUp(id: RouteId, km: number) {
  const { heights, speeds, hours } = made[id];
  const last = Math.min(heights.length - 1, Math.round(km / STEP));
  let [climb, top] = [0, 0];
  for (let i = 1; i <= last; i++) {
    climb += Math.max(0, (heights[i] ?? 0) - (heights[i - 1] ?? 0));
    if ((speeds[i] ?? 0) > (speeds[top] ?? 0)) top = i;
  }
  const exact = at(hours, km) * 60;
  const minutes = Math.round(exact);
  return {
    climb: Math.round(climb),
    minutes,
    // From the minutes you see, so the sum can be checked; a ride round the corner needs the seconds.
    mean: km > 0 ? (km / (minutes < 5 ? exact : minutes)) * 60 : 0,
    fastest: { speed: Math.round(speeds[top] ?? 0), km: top * STEP },
  };
}

/** Metres up from here to the next top, if the road climbs. */
export function climbAhead(id: RouteId, km: number) {
  const { heights } = made[id];
  const here = Math.round(km / STEP);
  let i = here;
  while ((heights[i + 1] ?? Number.NEGATIVE_INFINITY) > (heights[i] ?? 0)) i++;
  return { up: Math.round((heights[i] ?? 0) - (heights[here] ?? 0)), km: (i - here) * STEP };
}

export const time = (minutes: number) =>
  minutes < 60
    ? `${minutes} min`
    : `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")} h`;
