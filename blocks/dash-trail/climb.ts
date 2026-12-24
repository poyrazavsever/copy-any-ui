import { heightAt, noise, PEAK, type Spot, TOP } from "./terrain";

/** Three days on an invented mountain, one sample every ten minutes. */

const FOOT = 1640;
const SUMMIT = 4218;
const EVERY = 10;

export type Sample = {
  day: number;
  /** Minutes since midnight. */
  time: number;
  x: number;
  y: number;
  z: number;
  altitude: number;
  steps: number;
  heart: number;
  breath: number;
};

const polar = (deg: number, r: number): Spot => [
  Math.cos((deg * Math.PI) / 180) * r,
  Math.sin((deg * Math.PI) / 180) * r,
];

/** Compass angles run clockwise with 90 towards the reader. */
const legs: { day: number; start: number; count: number; rest: number[]; way: Spot[] }[] = [
  {
    day: 0,
    start: 450,
    count: 47,
    rest: [14, 15, 30, 31, 32],
    way: [polar(164, 0.9), polar(157, 0.77), polar(144, 0.7), polar(139, 0.6), polar(125, 0.57)],
  },
  {
    day: 1,
    start: 480,
    count: 45,
    rest: [11, 22, 23, 24, 36],
    way: [polar(125, 0.57), polar(110, 0.51), polar(106, 0.42), polar(120, 0.35), polar(136, 0.27)],
  },
  {
    day: 2,
    start: 200,
    count: 35,
    rest: [12, 13, 25],
    way: [polar(136, 0.27), polar(118, 0.2), polar(96, 0.13), polar(60, 0.04), PEAK],
  },
  {
    day: 2,
    start: 550,
    count: 38,
    rest: [0, 17, 18, 19],
    way: [
      PEAK,
      polar(10, 0.14),
      polar(28, 0.27),
      polar(22, 0.42),
      polar(38, 0.55),
      polar(47, 0.7),
      polar(58, 0.78),
      polar(56, 0.9),
    ],
  },
];

/** A soft curve through the given spots, as evenly spaced points. */
function trace(way: Spot[]) {
  const line: Spot[] = [];
  for (let i = 0; i < way.length - 1; i++) {
    const p = [way[Math.max(0, i - 1)], way[i], way[i + 1], way[Math.min(way.length - 1, i + 2)]];
    for (let k = 0; k < 24; k++) {
      const t = k / 24;
      const f = (c: 0 | 1) =>
        0.5 *
        (2 * p[1][c] +
          (p[2][c] - p[0][c]) * t +
          (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * t * t +
          (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * t * t * t);
      line.push([f(0), f(1)]);
    }
  }
  line.push(way[way.length - 1]);
  const far = [0];
  for (let i = 1; i < line.length; i++)
    far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  return (u: number): Spot => {
    const d = u * far[far.length - 1];
    let i = 1;
    while (i < far.length - 1 && far[i] < d) i++;
    const t = (d - far[i - 1]) / (far[i] - far[i - 1] || 1);
    return [
      line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t,
      line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t,
    ];
  };
}

export const samples: Sample[] = [];
const ends: number[] = [];

legs.forEach((leg, l) => {
  const at = trace(leg.way);
  const paces = Array.from({ length: leg.count }, (_, i) => {
    if (leg.rest.includes(i)) return i % 2 ? 0 : 60;
    const flat = [640, 520, 350, 690][l];
    return Math.round(flat * (0.72 + 0.5 * noise(i * 0.55 + l * 40, l * 7 + 0.5)));
  });
  const all = paces.reduce((a, b) => a + b, 0);
  let gone = 0;
  paces.forEach((steps, i) => {
    gone += i ? steps : 0;
    const [x, y] = at(Math.min(1, gone / (all - paces[0])));
    const z = heightAt(x, y);
    const busy = steps < 100 ? 0 : 1;
    const high = z / TOP;
    const wave = noise(i * 0.36 + l * 23, 3.5);
    const heart = Math.round(
      busy
        ? (l === 3 ? 92 : 104) + high * 22 + wave * (l === 3 ? 34 : 46)
        : 82 + high * 12 + wave * 8,
    );
    samples.push({
      day: leg.day,
      time: leg.start + i * EVERY,
      x,
      y,
      z,
      altitude: Math.round(FOOT + (z / TOP) * (SUMMIT - FOOT)),
      steps,
      heart,
      breath: Math.round(11 + (heart - 80) * 0.2 + high * 4 + noise(i * 1.7, l + 9.5) * 5),
    });
  });
  ends.push(samples.length - 1);
});

export const LAST = samples.length - 1;

export const days = [0, 1, 2].map((d) => {
  const first = samples.findIndex((p) => p.day === d);
  const own = samples.filter((p) => p.day === d);
  const mean = (k: "heart" | "breath") =>
    Math.round(own.reduce((sum, p) => sum + p[k], 0) / own.length);
  return {
    name: `Day ${d + 1}`,
    date: `${12 + d} September`,
    first,
    own,
    steps: own.reduce((sum, p) => sum + p.steps, 0),
    heart: mean("heart"),
    breath: mean("breath"),
  };
});

export type Stop = {
  id: string;
  at: number;
  name: string;
  note: string;
  pin: "S" | "F" | "camp" | "top";
};

export const stops: Stop[] = [
  { id: "hut", at: 0, name: "Tarn hut", note: "Four rolls, one good map, no hurry.", pin: "S" },
  {
    id: "meadow",
    at: ends[0],
    name: "Meadow camp",
    note: "Tents up before the rain.",
    pin: "camp",
  },
  {
    id: "high",
    at: ends[1],
    name: "High camp",
    note: "Soup at five, asleep by seven.",
    pin: "camp",
  },
  { id: "top", at: ends[2], name: "Summit", note: "Ten minutes of cloud and cake.", pin: "top" },
  { id: "mill", at: ends[3], name: "Old mill", note: "Knees complaining. Bus on time.", pin: "F" },
];

export const clock = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
export const thousands = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
