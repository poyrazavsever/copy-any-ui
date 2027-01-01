import type { Star } from "./stars";

/** Where and when. Minutes count from noon to noon through the night, so midnight is 1440. */
export const NIGHT = {
  date: "Saturday 9 January",
  place: "50° north",
  latitude: 50,
  /** Star time at 18:00, in hours. It belongs to the date and the longitude (here 9 January 2027, 10° east). */
  starTime: 0.934,
  first: 18 * 60,
  last: 30 * 60,
  start: 22 * 60,
};

const RAD = Math.PI / 180;

/** Height over the horizon and direction (0 north, 90 east), both in degrees. */
export function heightOf(star: Star, minute: number) {
  "worklet";
  const time = NIGHT.starTime + ((minute - 1080) / 60) * 1.00274;
  const turn = (time - star[0]) * 15 * RAD;
  const dec = star[1] * RAD;
  const lat = NIGHT.latitude * RAD;
  const up = Math.asin(
    Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(turn),
  );
  const way = Math.atan2(
    -Math.cos(dec) * Math.sin(turn),
    Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.cos(turn) * Math.sin(lat),
  );
  return { up: up / RAD, way: (way / RAD + 360) % 360 };
}

/** On the round map: the middle is overhead, the rim is the horizon. East lies left, as you look up. */
export function onMap(star: Star, minute: number, radius: number) {
  "worklet";
  const { up, way } = heightOf(star, minute);
  const out = ((90 - up) / 90) * radius;
  return {
    x: radius - Math.sin(way * RAD) * out,
    y: radius - Math.cos(way * RAD) * out,
    up,
  };
}

/** As you see it standing in front of it: up is up. Middle is the point you look at; sizes in degrees. */
export function inView(star: Star, minute: number, look: { up: number; way: number }) {
  const { up, way } = heightOf(star, minute);
  const [a, b, c] = [up * RAD, look.up * RAD, (way - look.way) * RAD];
  const k = 2 / (1 + Math.sin(b) * Math.sin(a) + Math.cos(b) * Math.cos(a) * Math.cos(c)) / RAD;
  return {
    x: k * Math.cos(a) * Math.sin(c),
    y: -k * (Math.cos(b) * Math.sin(a) - Math.sin(b) * Math.cos(a) * Math.cos(c)),
  };
}

/** Radius of the dot for a star. */
export const dotOf = (mag: number) => {
  "worklet";
  return Math.max(1.1, 3.9 - mag * 0.95);
};
export const circle = (x: number, y: number, r: number) => {
  "worklet";
  const d = r.toFixed(2);
  return `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${d} ${d} 0 1 0 ${(r * 2).toFixed(2)} 0a${d} ${d} 0 1 0 ${(-r * 2).toFixed(2)} 0Z`;
};

const WINDS = [
  "north",
  "north-east",
  "east",
  "south-east",
  "south",
  "south-west",
  "west",
  "north-west",
];
export const windOf = (way: number) => WINDS[Math.round(way / 45) % 8] ?? "north";
export const clock = (minute: number) =>
  `${Math.floor(minute / 60) % 24}:${String(minute % 60).padStart(2, "0")}`;
