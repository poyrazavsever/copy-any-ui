export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

/** When a job is ready. We work Monday to Saturday, so Sunday is stepped over. */
export function ready(from: number, days: number) {
  const weeks = Math.floor((from + days) / DAYS.length);
  return {
    day: DAYS[(from + days) % DAYS.length],
    week: ["this week", "next week"][weeks] ?? "in two weeks",
  };
}

export type Job = { id: string; name: string; price: number; days: number };

export const PRICES: { garment: string; jobs: Job[] }[] = [
  {
    garment: "Trousers and jeans",
    jobs: [
      { id: "t1", name: "Shortened, plain hem", price: 14, days: 2 },
      { id: "t2", name: "Shortened by more than 6 cm", price: 18, days: 3 },
      { id: "t3", name: "Jeans, original hem kept", price: 18, days: 2 },
      { id: "t4", name: "Waist in or out", price: 19, days: 3 },
      { id: "t5", name: "Legs narrowed", price: 24, days: 3 },
    ],
  },
  {
    garment: "Dresses and skirts",
    jobs: [
      { id: "d1", name: "Straight skirt shortened", price: 16, days: 3 },
      { id: "d2", name: "Lined dress shortened", price: 26, days: 4 },
      { id: "d3", name: "Waist in, to 1.5 cm a side", price: 24, days: 4 },
      { id: "d4", name: "Waist in, more than 1.5 cm", price: 32, days: 5 },
      { id: "d5", name: "Straps shortened", price: 12, days: 2 },
    ],
  },
  {
    garment: "Jackets and coats",
    jobs: [
      { id: "j1", name: "Sleeves shortened", price: 26, days: 4 },
      { id: "j2", name: "Sleeves, buttons moved", price: 32, days: 5 },
      { id: "j3", name: "Sleeves, from the shoulder", price: 46, days: 7 },
      { id: "j4", name: "Sides taken in", price: 34, days: 5 },
      { id: "j5", name: "New lining", price: 85, days: 10 },
    ],
  },
  {
    garment: "Shirts and blouses",
    jobs: [
      { id: "s1", name: "Sides in, to 2.5 cm a side", price: 16, days: 2 },
      { id: "s2", name: "Sides in, more than 2.5 cm", price: 20, days: 3 },
      { id: "s3", name: "Sleeves shortened", price: 18, days: 3 },
      { id: "s4", name: "Worn collar turned", price: 15, days: 3 },
      { id: "s5", name: "Button sewn back", price: 4, days: 1 },
    ],
  },
];

export const ZIPS: Job[] = [
  { id: "z1", name: "Slider only", price: 7, days: 1 },
  { id: "z2", name: "Trouser or jeans fly", price: 16, days: 3 },
  { id: "z3", name: "Hidden zip in a dress", price: 24, days: 4 },
  { id: "z4", name: "Jacket, open at the end", price: 28, days: 4 },
];

export const HOLES: Job[] = [
  { id: "h1", name: "Split seam", price: 8, days: 1 },
  { id: "h2", name: "Pocket bag replaced", price: 13, days: 2 },
  { id: "h3", name: "Jeans patched from behind", price: 14, days: 2 },
  { id: "h4", name: "Elbow patches, the pair", price: 22, days: 3 },
];

export const EXPRESS_FEE = 8;

/** Express prices are the normal price plus the fee. A button stays a button. */
export const EXPRESS = [
  { name: "Button sewn back", minutes: 10, price: 4 },
  { name: "Split seam", minutes: 20, price: 8 + EXPRESS_FEE },
  { name: "New zip slider", minutes: 25, price: 7 + EXPRESS_FEE },
  { name: "Trousers shortened", minutes: 35, price: 14 + EXPRESS_FEE },
  { name: "Straight skirt shortened", minutes: 45, price: 16 + EXPRESS_FEE },
  { name: "Jeans, original hem kept", minutes: 50, price: 18 + EXPRESS_FEE },
];

export function clock(minutes: number) {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

const MONTHS = [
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
const WEEK = ["Sunday", ...DAYS];
const DAY = 86_400_000;

/** Counts back from the wedding. A visit that lands on a Sunday moves to the Saturday before. */
export function countBack(iso: string, daysBefore: number) {
  const wedding = Date.parse(`${iso}T00:00:00Z`);
  if (Number.isNaN(wedding)) return null;
  let date = new Date(wedding - daysBefore * DAY);
  if (daysBefore > 0 && date.getUTCDay() === 0) date = new Date(date.getTime() - DAY);
  return {
    weekday: WEEK[date.getUTCDay()],
    day: `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`,
  };
}
