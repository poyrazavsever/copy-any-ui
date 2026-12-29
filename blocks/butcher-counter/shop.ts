/** Everything the shop sells and knows. Weights in grams, money in pence. */

export type CutId = "ribeye" | "chop" | "lamb" | "chicken" | "brisket" | "sausage";

type Cook = { name: string; how: (size: number) => string };

export type Cut = {
  id: CutId;
  name: string;
  /** Used in the order: "2 ribeye steaks". */
  one: string;
  many: string;
  perKilo: number;
  /** "cm" is cut to a thickness, "g" is picked by the weight of one piece. */
  unit: "cm" | "g";
  question: string;
  min: number;
  max: number;
  step: number;
  start: number;
  gramsPerCm?: number;
  pieces: number;
  most: number;
  cooks: [Cook, Cook, ...Cook[]];
};

const half = (n: number) => Math.round(n * 2) / 2;
const minutes = (n: number) => {
  const whole = Math.floor(n);
  const text = n === whole ? `${n}` : whole ? `${whole}½` : "½";
  return `${text} ${n === 1 ? "minute" : "minutes"}`;
};
const five = (n: number) => Math.round(n / 5) * 5;
const hours = (g: number) => `${half(3 + (g / 1000) * 0.7)}`.replace(".5", "½");

export const CUTS: Cut[] = [
  {
    id: "ribeye",
    name: "Ribeye steak",
    one: "ribeye steak",
    many: "ribeye steaks",
    perKilo: 3400,
    unit: "cm",
    question: "How thick",
    min: 2,
    max: 4,
    step: 0.5,
    start: 3,
    gramsPerCm: 120,
    pieces: 2,
    most: 6,
    cooks: [
      {
        name: "Rare",
        how: (cm) => `Very hot pan, ${minutes(half(cm * 0.8))} a side. Rest it for 5.`,
      },
      {
        name: "Medium rare",
        how: (cm) => `Very hot pan, ${minutes(half(cm * 1.05))} a side. Rest it for 5.`,
      },
      {
        name: "Medium",
        how: (cm) => `Hot pan, ${minutes(half(cm * 1.35))} a side. Rest it for 5.`,
      },
    ],
  },
  {
    id: "chop",
    name: "Pork chop",
    one: "pork chop",
    many: "pork chops",
    perKilo: 1150,
    unit: "cm",
    question: "How thick",
    min: 2,
    max: 4,
    step: 0.5,
    start: 2.5,
    gramsPerCm: 110,
    pieces: 2,
    most: 6,
    cooks: [
      {
        name: "Pan",
        how: (cm) => `Fat edge first, then ${minutes(half(cm * 2))} a side, to 75°C in the middle.`,
      },
      {
        name: "Grill",
        how: (cm) =>
          `Medium heat, ${minutes(half(cm * 2.4))} a side, to 75°C in the middle. Rest it.`,
      },
    ],
  },
  {
    id: "lamb",
    name: "Lamb leg steak",
    one: "lamb leg steak",
    many: "lamb leg steaks",
    perKilo: 1900,
    unit: "cm",
    question: "How thick",
    min: 1.5,
    max: 3,
    step: 0.5,
    start: 2,
    gramsPerCm: 100,
    pieces: 2,
    most: 6,
    cooks: [
      {
        name: "Pink",
        how: (cm) => `Hot pan, ${minutes(half(cm * 1.5))} a side. Rest it for 5.`,
      },
      {
        name: "Medium",
        how: (cm) => `Hot pan, ${minutes(half(cm * 2))} a side. Rest it for 5.`,
      },
    ],
  },
  {
    id: "chicken",
    name: "Chicken leg",
    one: "chicken leg",
    many: "chicken legs",
    perKilo: 680,
    unit: "g",
    question: "How big, each",
    min: 220,
    max: 300,
    step: 20,
    start: 260,
    pieces: 4,
    most: 6,
    cooks: [
      {
        name: "Oven",
        how: (g) => `200°C, about ${five(g / 6.2)} minutes, until it reads 75°C at the bone.`,
      },
      {
        name: "Braise",
        how: () => "Brown the skin, then 50 minutes in stock, lid on, to 75°C at the bone.",
      },
    ],
  },
  {
    id: "brisket",
    name: "Rolled brisket",
    one: "rolled brisket",
    many: "rolled briskets",
    perKilo: 1350,
    unit: "g",
    question: "How big, each",
    min: 800,
    max: 2000,
    step: 100,
    start: 1400,
    pieces: 1,
    most: 2,
    cooks: [
      {
        name: "Braise",
        how: (g) => `150°C, lid on, a glass of stock. About ${hours(g)} hours, until a fork turns.`,
      },
      {
        name: "Simmer",
        how: (g) => `Salted water that barely moves, about ${hours(g)} hours. Keep the broth.`,
      },
    ],
  },
  {
    id: "sausage",
    name: "Pork sausage",
    one: "pork sausage",
    many: "pork sausages",
    perKilo: 1050,
    unit: "g",
    question: "How big, each",
    min: 60,
    max: 120,
    step: 30,
    start: 90,
    pieces: 6,
    most: 12,
    cooks: [
      {
        name: "Pan",
        how: (g) =>
          `Low heat, ${Math.round(4 + g / 7.5)} minutes, turning often. Cook right through.`,
      },
      {
        name: "Oven",
        how: (g) => `180°C, ${five(g / 3.6)} minutes, turned once. Cook right through.`,
      },
    ],
  },
];

export const findCut = (id: CutId) => CUTS.find((c) => c.id === id) as Cut;

export const gramsOf = (cut: Cut, size: number, pieces: number) =>
  Math.round((cut.gramsPerCm ?? 1) * size * pieces);

export const priceOf = (grams: number, perKilo: number) => Math.round((grams * perKilo) / 1000);

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

export const weight = (grams: number) =>
  grams < 1000 ? `${grams} g` : `${(grams / 1000).toFixed(2)} kg`;

export const sizeText = (cut: Cut, size: number) =>
  cut.unit === "cm" ? `${size} cm` : weight(size);

/* ---------- weekend roasts ---------- */

export const ROASTS = [
  {
    id: "rib",
    name: "Rolled rib of beef",
    note: "Boned, tied, fat left on",
    perKilo: 2900,
    each: 300,
  },
  {
    id: "leg",
    name: "Leg of lamb",
    note: "On the bone, shank trimmed",
    perKilo: 1750,
    each: 400,
  },
  {
    id: "shoulder",
    name: "Shoulder of pork",
    note: "Boned, skin scored for crackling",
    perKilo: 980,
    each: 300,
  },
] as const;

/* ---------- Thursday sausages, always six links of 90 g ---------- */

export const SIX = 540;

export const LINKS = [
  { id: "pepper", name: "Pork and black pepper", perKilo: 1050, skin: "#cf7a74", dark: "#a9524f" },
  { id: "leek", name: "Pork and leek", perKilo: 1100, skin: "#dc9a86", dark: "#b56e5d" },
  { id: "rosemary", name: "Lamb and rosemary", perKilo: 1400, skin: "#a8434c", dark: "#7d2832" },
  { id: "onion", name: "Beef and onion", perKilo: 1200, skin: "#8c2b35", dark: "#651923" },
] as const;

/* ---------- opening hours and collection days ---------- */

export const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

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

/** Opening hours by weekday, Sunday first. */
export const OPEN: ([number, number] | null)[] = [
  null,
  null,
  [8, 17.5],
  [8, 17.5],
  [8, 17.5],
  [8, 17.5],
  [7.5, 14],
];

export const clock = (h: number) => `${Math.floor(h)}:${h % 1 ? "30" : "00"}`;

export type Day = {
  key: string;
  weekday: number;
  date: number | null;
  long: string;
  short: string;
};

const toDay = (d: Date): Day => ({
  key: `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`,
  weekday: d.getDay(),
  date: d.getDate(),
  long: `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`,
  short: `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`,
});

const plus = (d: Date, days: number, hour = 12) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, hour);

/** The next Wednesday at 18:00 that has not passed yet. */
export function cutOff(now: Date) {
  const wednesday = plus(now, (3 - now.getDay() + 7) % 7, 18);
  return wednesday > now ? wednesday : plus(wednesday, 7, 18);
}

export const longDate = (d: Date) => toDay(d).long;

/** Days an order can be collected. Without a date (first paint) only the names are known. */
export function collectDays(now: Date | null, hasRoast: boolean, hasSausage: boolean): Day[] {
  if (!now) {
    return [2, 3, 4, 5, 6].map((weekday) => ({
      key: `${weekday}`,
      weekday,
      date: null,
      long: DAYS[weekday],
      short: DAYS[weekday],
    }));
  }
  if (hasRoast) {
    const last = cutOff(now);
    return [toDay(plus(last, 2)), toDay(plus(last, 3))];
  }
  const week = [1, 2, 3, 4, 5, 6, 7].map((n) => toDay(plus(now, n))).filter((d) => OPEN[d.weekday]);
  return hasSausage ? week.filter((d) => d.weekday >= 4) : week;
}

/** Whole hours to choose from. Sausages leave the kitchen at noon on Thursday. */
export function collectHours(weekday: number, hasSausage: boolean) {
  const open = OPEN[weekday] ?? [8, 17];
  const first = hasSausage && weekday === 4 ? 12 : Math.ceil(open[0]);
  const last = Math.ceil(open[1]) - 1;
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}
