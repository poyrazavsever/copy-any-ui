/** Everything the page knows: four cabins, their prices and the nights that are gone. */

export type Season = "winter" | "spring" | "summer" | "autumn";
export type CabinId = "jetty" | "pines" | "red" | "lantern";

/** Night prices: Sunday to Thursday, then Friday and Saturday. */
type Price = [number, number];

export type Cabin = {
  id: CabinId;
  name: string;
  line: string;
  sleeps: number;
  /** Walk from the car park in metres. */
  walk: number;
  price: Record<Season, Price>;
  /** Where the bookings start in the pattern below. */
  shift: number;
};

export const CABINS: Cabin[] = [
  {
    id: "jetty",
    name: "Jetty",
    line: "On legs in the water. The boat is tied to the kitchen side.",
    sleeps: 4,
    walk: 160,
    price: { winter: [120, 150], spring: [135, 170], summer: [190, 235], autumn: [130, 165] },
    shift: 0,
  },
  {
    id: "pines",
    name: "Pines",
    line: "One room of logs in the trees, for two people and a book each.",
    sleeps: 2,
    walk: 480,
    price: { winter: [80, 105], spring: [90, 115], summer: [120, 150], autumn: [90, 115] },
    shift: 9,
  },
  {
    id: "red",
    name: "Red House",
    line: "Alone on the hill, with weather on all four sides.",
    sleeps: 4,
    walk: 880,
    price: { winter: [95, 120], spring: [110, 140], summer: [150, 185], autumn: [105, 135] },
    shift: 17,
  },
  {
    id: "lantern",
    name: "Lantern",
    line: "The big one. Six beds, one long table, light on the ice.",
    sleeps: 6,
    walk: 1200,
    price: { winter: [240, 295], spring: [190, 235], summer: [230, 280], autumn: [195, 240] },
    shift: 26,
  },
];

export const SEASONS: { id: Season; name: string; month: number }[] = [
  { id: "winter", name: "Winter", month: 1 },
  { id: "spring", name: "Spring", month: 4 },
  { id: "summer", name: "Summer", month: 6 },
  { id: "autumn", name: "Autumn", month: 9 },
];

export const CLEANING = 45;
export const LINEN = 9;
export const MIN_NIGHTS = 2;
export const MAX_NIGHTS = 14;

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const STARTS = LENGTHS.map((_, m) => LENGTHS.slice(0, m).reduce((a, b) => a + b, 0));

/** A day is a number: 0 is 1 January 2027, a Friday. */
export const YEAR_DAYS = 365;
export const weekday = (day: number) => (day + 4) % 7;
export const monthOf = (day: number) => {
  let m = 11;
  while (STARTS[m] > day) m--;
  return m;
};
export const dateOf = (day: number) => day - STARTS[monthOf(day)] + 1;
export const monthDays = (m: number) => Array.from({ length: LENGTHS[m] }, (_, i) => STARTS[m] + i);
export const firstOf = (m: number) => STARTS[m];
export const longDate = (day: number) =>
  `${DAYS[weekday(day)]} ${dateOf(day)} ${MONTHS[monthOf(day)]}`;

export const seasonOf = (day: number): Season => {
  const m = monthOf(day);
  if (m === 11 || m < 2) return "winter";
  if (m < 5) return "spring";
  return m < 8 ? "summer" : "autumn";
};
export const isWeekend = (day: number) => weekday(day) === 4 || weekday(day) === 5;
export const nightPrice = (cabin: Cabin, day: number) =>
  cabin.price[seasonOf(day)][isWeekend(day) ? 1 : 0];

/** Free, taken, free, taken: a sample of bookings. Replace it with your own. */
const RUNS = [4, 3, 6, 2, 5, 4, 3, 2, 7, 3];
const CYCLE = RUNS.reduce((a, b) => a + b, 0);
export const isTaken = (cabin: Cabin, day: number) => {
  let at = (day + cabin.shift) % CYCLE;
  for (let i = 0; i < RUNS.length; i++) {
    if (at < RUNS[i]) return i % 2 === 1;
    at -= RUNS[i];
  }
  return false;
};

const freeNights = (cabin: Cabin, from: number) => {
  let n = 0;
  while (n < MAX_NIGHTS && from + n < YEAR_DAYS - 1 && !isTaken(cabin, from + n)) n++;
  return n;
};
export const canArrive = (cabin: Cabin, day: number) => freeNights(cabin, day) >= MIN_NIGHTS;
export const canLeave = (cabin: Cabin, from: number, day: number) =>
  day - from >= MIN_NIGHTS && day - from <= freeNights(cabin, from);

/** The first long weekend that is still free, so the page always shows a real price. */
export const propose = (cabin: Cabin, month: number) => {
  for (let d = firstOf(month); d < YEAR_DAYS - 4; d++)
    if (weekday(d) === 4 && canLeave(cabin, d, d + 3)) return { from: d, to: d + 3 };
  for (let d = firstOf(month); d >= 0; d--)
    if (canLeave(cabin, d, d + 2)) return { from: d, to: d + 2 };
  return { from: firstOf(month), to: firstOf(month) + 2 };
};

export type Line = { key: string; label: string; count: number; each: number };
export const bill = (cabin: Cabin, from: number, to: number, guests: number) => {
  const lines: Line[] = [];
  for (let d = from; d < to; d++) {
    const key = `${seasonOf(d)}-${isWeekend(d)}`;
    const found = lines.find((l) => l.key === key);
    if (found) found.count++;
    else {
      const season = seasonOf(d);
      lines.push({
        key,
        label: `${season[0].toUpperCase()}${season.slice(1)}, ${isWeekend(d) ? "Friday or Saturday" : "Sunday to Thursday"}`,
        count: 1,
        each: nightPrice(cabin, d),
      });
    }
  }
  const nights = lines.reduce((sum, l) => sum + l.count * l.each, 0);
  return { lines, total: nights + LINEN * guests + CLEANING };
};

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
