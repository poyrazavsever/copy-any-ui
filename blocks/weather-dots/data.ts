export type Kind = "clear" | "partly" | "cloud" | "rain" | "snow" | "wind" | "fog";

type Day = { low: number; high: number; sky: [from: number, kind: Kind][] };
type City = { name: string; rise: number; set: number; days: Day[] };

export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const longDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const HOURS = days.length * 24;
/** Monday, one in the afternoon. */
export const START = 13;

const day = (low: number, high: number, ...sky: Day["sky"]): Day => ({ low, high, sky });

export const cities: City[] = [
  {
    name: "Bergen",
    rise: 7.2,
    set: 18.6,
    days: [
      day(8, 15, [0, "clear"], [6, "fog"], [9, "partly"], [12, "cloud"], [18, "rain"]),
      day(7, 12, [0, "rain"], [10, "partly"], [15, "clear"]),
      day(5, 11, [0, "clear"], [7, "wind"], [16, "cloud"], [20, "rain"]),
      day(4, 9, [0, "rain"], [14, "cloud"], [19, "partly"]),
      day(2, 8, [0, "fog"], [10, "clear"]),
      day(-1, 3, [0, "cloud"], [8, "snow"], [17, "cloud"], [21, "clear"]),
      day(-2, 5, [0, "clear"], [12, "partly"], [16, "wind"]),
    ],
  },
  {
    name: "Lisbon",
    rise: 7.4,
    set: 19.1,
    days: [
      day(17, 27, [0, "fog"], [9, "clear"], [19, "partly"]),
      day(18, 29, [0, "clear"]),
      day(18, 28, [0, "clear"], [13, "wind"], [21, "clear"]),
      day(17, 24, [0, "partly"], [11, "cloud"], [16, "rain"], [20, "partly"]),
      day(16, 23, [0, "fog"], [8, "partly"], [13, "clear"]),
      day(16, 25, [0, "clear"], [15, "partly"]),
      day(17, 26, [0, "clear"], [14, "wind"]),
    ],
  },
  {
    name: "Sapporo",
    rise: 6.1,
    set: 16.9,
    days: [
      day(-4, 1, [0, "cloud"], [7, "snow"], [17, "cloud"], [20, "clear"]),
      day(-6, 0, [0, "clear"], [11, "partly"], [15, "snow"]),
      day(-5, -1, [0, "snow"], [6, "wind"], [18, "clear"]),
      day(-7, 1, [0, "clear"], [13, "cloud"]),
      day(-3, 4, [0, "cloud"], [9, "rain"], [15, "fog"]),
      day(-2, 3, [0, "fog"], [9, "cloud"], [14, "snow"]),
      day(-5, 2, [0, "clear"], [16, "partly"]),
    ],
  },
];

const wet = (kind: Kind) => kind === "rain" || kind === "snow";

/** Hour by hour for the whole week: the sky as written, the warmth along a curve. */
export const weeks = cities.map((city) => {
  const kinds: Kind[] = [];
  const marks: [number, number][] = [];
  city.days.forEach((d, i) => {
    for (let h = 0; h < 24; h++)
      kinds.push(d.sky.reduce((k, [from, kind]) => (h >= from ? kind : k), d.sky[0][1]));
    marks.push([i * 24 + 5, d.low], [i * 24 + 15, d.high]);
  });
  const temps = kinds.map((_, h) => {
    const next = marks.findIndex(([at]) => at >= h);
    if (next === 0) return marks[0][1] + Math.round((5 - h) / 4);
    if (next < 0) return Math.round(marks[marks.length - 1][1] - (h - (HOURS - 9)) * 0.6);
    const [a, from] = marks[next - 1];
    const [b, to] = marks[next];
    return Math.round(from + (to - from) * (0.5 - 0.5 * Math.cos(((h - a) / (b - a)) * Math.PI)));
  });
  return { ...city, kinds, temps };
});

export type Week = (typeof weeks)[number];

export const clock = (h: number) => `${String(h % 24).padStart(2, "0")}:00`;
export const degrees = (t: number) => `${t < 0 ? "−" : ""}${Math.abs(t)}°`;
export const isNight = (week: Week, h: number) => h % 24 < week.rise || h % 24 > week.set;

const hours = (n: number) => (n === 1 ? "hour" : `${n} hours`);

/** What the sky does now and when that matters, in two lines. The last words are the strong ones. */
export function tell(week: Week, h: number) {
  const kind = week.kinds[h];
  const now = {
    clear: isNight(week, h) ? "A clear night in" : "Sun over",
    partly: "Some cloud over",
    cloud: "Cloud over",
    rain: "Rain in",
    snow: "Snow in",
    wind: "Wind over",
    fog: "Fog over",
  }[kind];
  const first = `${now} ${week.name},`;
  const change = week.kinds.findIndex((k, i) => i > h && wet(k) !== wet(kind));
  if (wet(kind))
    return change < 0
      ? { first, rest: "and it stays ", strong: "until Monday" }
      : { first, rest: "it stops in ", strong: change - h === 1 ? "an hour" : hours(change - h) };
  if (change < 0) return { first, rest: "dry until ", strong: "next week" };
  const what = week.kinds[change];
  if (change - h > 14)
    return { first, rest: `no ${what} before `, strong: longDays[Math.floor(change / 24)] };
  return {
    first,
    rest: `no ${what} for `,
    strong: change - h === 1 ? "an hour" : hours(change - h),
  };
}

export const spoken = (week: Week, h: number) =>
  `${longDays[Math.floor(h / 24)]} ${clock(h)}, ${degrees(week.temps[h])}, ${week.kinds[h] === "partly" ? "some cloud" : week.kinds[h]}`;
