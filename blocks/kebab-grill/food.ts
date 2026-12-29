export type SkewerId = "adana" | "lamb" | "pepper" | "chicken" | "aubergine" | "urfa";
export type Heat = 0 | 1 | 2 | 3;
export type Dish = { name: string; grams: string; heat: Heat; pence: number; note?: string };
export type Skewer = {
  id: SkewerId;
  name: string;
  short: string;
  note: string;
  grams: number;
  heat: Heat;
  pence: number;
  strip: string;
  mask: string;
  shade: string;
};

/** In the order they lie on the fire. Weights are raw. */
export const SKEWERS: Skewer[] = [
  {
    id: "adana",
    name: "Adana",
    short: "Adana",
    note: "Lamb chopped by hand with red pepper and tail fat.",
    grams: 200,
    heat: 2,
    pence: 1450,
    strip: "url(/blocks/kebab-grill/adana.webp)",
    mask: "url(/blocks/kebab-grill/adana-mask.webp)",
    shade: "url(/blocks/kebab-grill/adana-shade.webp)",
  },
  {
    id: "lamb",
    name: "Lamb shish",
    short: "Lamb",
    note: "Leg of lamb in cubes, a night in onion juice and thyme.",
    grams: 180,
    heat: 0,
    pence: 1700,
    strip: "url(/blocks/kebab-grill/lamb.webp)",
    mask: "url(/blocks/kebab-grill/lamb-mask.webp)",
    shade: "url(/blocks/kebab-grill/lamb-shade.webp)",
  },
  {
    id: "pepper",
    name: "Tomato and pepper",
    short: "Tomato",
    note: "Whole tomatoes and long green peppers, blistered. No meat.",
    grams: 240,
    heat: 1,
    pence: 800,
    strip: "url(/blocks/kebab-grill/pepper.webp)",
    mask: "url(/blocks/kebab-grill/pepper-mask.webp)",
    shade: "url(/blocks/kebab-grill/pepper-shade.webp)",
  },
  {
    id: "chicken",
    name: "Chicken shish",
    short: "Chicken",
    note: "Boned thigh in yoghurt, garlic and sweet paprika.",
    grams: 200,
    heat: 1,
    pence: 1350,
    strip: "url(/blocks/kebab-grill/chicken.webp)",
    mask: "url(/blocks/kebab-grill/chicken-mask.webp)",
    shade: "url(/blocks/kebab-grill/chicken-shade.webp)",
  },
  {
    id: "aubergine",
    name: "Aubergine kebab",
    short: "Aubergine",
    note: "Minced lamb between thick rounds of aubergine.",
    grams: 260,
    heat: 0,
    pence: 1550,
    strip: "url(/blocks/kebab-grill/aubergine.webp)",
    mask: "url(/blocks/kebab-grill/aubergine-mask.webp)",
    shade: "url(/blocks/kebab-grill/aubergine-shade.webp)",
  },
  {
    id: "urfa",
    name: "Urfa",
    short: "Urfa",
    note: "The same chopped lamb as the Adana, without the chilli.",
    grams: 200,
    heat: 0,
    pence: 1450,
    strip: "url(/blocks/kebab-grill/urfa.webp)",
    mask: "url(/blocks/kebab-grill/urfa-mask.webp)",
    shade: "url(/blocks/kebab-grill/urfa-shade.webp)",
  },
];

export const skewer = (id: SkewerId) => SKEWERS.find((k) => k.id === id) as Skewer;

export const GROUPS: { title: string; dishes: Dish[] }[] = [
  {
    title: "Off the grill",
    dishes: [
      { name: "Lamb cutlets, four", grams: "260 g", heat: 0, pence: 1950 },
      { name: "Chicken wings, eight", grams: "350 g", heat: 1, pence: 1200 },
      { name: "Köfte, five", grams: "180 g", heat: 0, pence: 1250 },
      { name: "Halloumi", grams: "160 g", heat: 0, pence: 950 },
    ],
  },
  {
    title: "Rolled in bread",
    dishes: [
      { name: "Adana wrap", grams: "120 g", heat: 2, pence: 950 },
      { name: "Chicken wrap", grams: "120 g", heat: 1, pence: 900 },
      { name: "Halloumi wrap", grams: "100 g", heat: 0, pence: 850 },
    ],
  },
  {
    title: "Small plates",
    dishes: [
      { name: "Smoked aubergine", grams: "150 g", heat: 0, pence: 600 },
      { name: "Hummus", grams: "150 g", heat: 0, pence: 550 },
      { name: "Ezme, chopped tomato", grams: "120 g", heat: 3, pence: 500 },
      { name: "Cacık, yoghurt and cucumber", grams: "150 g", heat: 0, pence: 450 },
    ],
  },
  {
    title: "Sweet and cold",
    dishes: [
      { name: "Künefe, for two", grams: "220 g", heat: 0, pence: 950 },
      { name: "Baked rice pudding", grams: "180 g", heat: 0, pence: 550 },
      { name: "Ayran", grams: "300 ml", heat: 0, pence: 300 },
      { name: "Şalgam, fermented turnip juice", grams: "300 ml", heat: 2, pence: 325 },
    ],
  },
];

export type Size = 2 | 4 | 6;
export const SIZES: Size[] = [2, 4, 6];
export const WORD: Record<Size, string> = { 2: "two", 4: "four", 6: "six" };
/** Three skewers for every two people. */
export const room = (size: Size) => (size / 2) * 3;
export const START: SkewerId[] = ["adana", "chicken", "lamb"];

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

export function bill(picks: SkewerId[]) {
  const full = picks.reduce((t, id) => t + skewer(id).pence, 0);
  const off = Math.round(full / 10);
  return { full, off, total: full - off, grams: picks.reduce((t, id) => t + skewer(id).grams, 0) };
}

export const PHONE = "01632 960417";
export const PHONE_LINK = "tel:+441632960417";

export const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;
/** Opening and closing hour by weekday, Sunday first. 26 is two in the morning. */
export const OPEN: [number, number][] = [
  [12, 23],
  [17, 23],
  [12, 24],
  [12, 24],
  [12, 24],
  [12, 26],
  [12, 26],
];
export const clock = (hour: number) =>
  `${String(Math.floor(hour) % 24).padStart(2, "0")}:${hour % 1 ? "30" : "00"}`;

export function openLine(now: Date) {
  const d = now.getDay();
  const h = now.getHours() + now.getMinutes() / 60;
  const late = OPEN[(d + 6) % 7][1];
  if (h + 24 < late) return `Open now, until ${clock(late)}`;
  const [from, to] = OPEN[d];
  if (h < from) return `Opens today at ${clock(from)}`;
  if (h < to) return `Open now, until ${clock(to)}`;
  return `Opens tomorrow at ${clock(OPEN[(d + 1) % 7][0])}`;
}
