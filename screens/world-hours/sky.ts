import type { City } from "./data";
import { MINUTE } from "./time";

const RAD = Math.PI / 180;
const NOON_2000 = Date.UTC(2000, 0, 1, 12);

/** How high the sun stands, in degrees. Below zero it has set. Good to about a minute of time. */
export function sunAt({ lat, lon }: Pick<City, "lat" | "lon">, at: number): number {
  const days = (at - NOON_2000) / 86_400_000;
  const anomaly = (357.529 + 0.98560028 * days) * RAD;
  const along =
    (280.459 + 0.98564736 * days + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * RAD;
  const tilt = 23.439 * RAD;
  const right = Math.atan2(Math.cos(tilt) * Math.sin(along), Math.cos(along));
  const up = Math.asin(Math.sin(tilt) * Math.sin(along));
  const turned = ((18.697374558 + 24.06570982441908 * days) * 15 + lon) * RAD - right;
  const high =
    Math.sin(lat * RAD) * Math.sin(up) + Math.cos(lat * RAD) * Math.cos(up) * Math.cos(turned);
  return Math.asin(high) / RAD;
}

/** Colour of the sky by the height of the sun, from deep night to noon. */
const SKY: [height: number, red: number, green: number, blue: number][] = [
  [-18, 20, 27, 62],
  [-11, 36, 46, 102],
  [-6, 84, 78, 146],
  [-2, 186, 122, 158],
  [1, 244, 176, 158],
  [6, 250, 220, 184],
  [13, 196, 224, 238],
  [30, 136, 196, 236],
  [60, 98, 172, 228],
];

export function skyAt(city: City, at: number): string {
  const sun = sunAt(city, at);
  const last = SKY[SKY.length - 1];
  const next = SKY.findIndex(([height]) => height >= sun);
  const to = next < 0 ? last : SKY[next];
  const from = next < 0 ? last : SKY[Math.max(0, next - 1)];
  const part = to === from ? 0 : (sun - from[0]) / (to[0] - from[0]);
  const mix = (i: 1 | 2 | 3) => Math.round(from[i] + (to[i] - from[i]) * part);
  return `rgb(${mix(1)}, ${mix(2)}, ${mix(3)})`;
}

type Ramp<T> = [T, T, ...T[]];

/** The sky between two moments, ready for a LinearGradient. */
export function skyBetween(city: City, from: number, to: number) {
  const steps = Math.max(2, Math.ceil((to - from) / (20 * MINUTE)));
  const at = Array.from({ length: steps + 1 }, (_, i) => i / steps);
  const all = at.map((part) => skyAt(city, from + (to - from) * part));
  // The long night is one colour; only its ends are needed.
  const kept = at.filter((_, i) => all[i] !== all[i - 1] || all[i] !== all[i + 1]);
  return {
    colors: kept.map((part) => all[at.indexOf(part)]) as Ramp<string>,
    locations: kept as Ramp<number>,
  };
}
