export const PHONE = "01632 960871";
export const EMAIL = "hello@bremmel.example";

export const euro = (n: number) => `€${n.toLocaleString("en-IE")}`;

/** The one price list. Every total on the page is made from it. */
export const PRICE = {
  lesson: 58,
  joining: 95,
  theory: 180,
  motorway: 128,
  night: 96,
  testDay: 165,
};

export const FIXED = [
  { name: "Joining and learning app", price: PRICE.joining },
  { name: "Theory course, eight evenings", price: PRICE.theory },
  { name: "Motorway drive, two hours", price: PRICE.motorway },
  { name: "Night drive, 90 minutes", price: PRICE.night },
  { name: "Test day, car and instructor", price: PRICE.testDay },
];

export type Before = "never" | "some" | "once";
export type PerWeek = 1 | 2 | 3;
export type Gearbox = "manual" | "automatic";

export const BEFORE: { id: Before; label: string; short: string; lessons: [number, number] }[] = [
  { id: "never", label: "Never", short: "never driven before", lessons: [28, 36] },
  { id: "some", label: "A few hours", short: "a few hours of driving", lessons: [18, 26] },
  { id: "once", label: "Often, years ago", short: "drove often, years ago", lessons: [8, 14] },
];

export const PER_WEEK: PerWeek[] = [1, 2, 3];

const WEEKS_IN_MONTH = 4.33;
/** The motorway drive, the night drive and the test itself take about two weeks more. */
const EXTRA_WEEKS = 2;

export function planFor(before: Before, perWeek: PerWeek) {
  const [low, high] = (BEFORE.find((b) => b.id === before) ?? BEFORE[0]).lessons;
  const fixed = FIXED.reduce((sum, item) => sum + item.price, 0);
  return {
    low,
    high,
    monthsLow: Math.max(1, Math.round((low / perWeek + EXTRA_WEEKS) / WEEKS_IN_MONTH)),
    monthsHigh: Math.ceil((high / perWeek + EXTRA_WEEKS) / WEEKS_IN_MONTH),
    totalLow: fixed + low * PRICE.lesson,
    totalHigh: fixed + high * PRICE.lesson,
  };
}

export const monthsText = (low: number, high: number) =>
  low === high ? `${low} ${low === 1 ? "month" : "months"}` : `${low} to ${high} months`;

export const CREW: {
  id: string;
  name: string;
  gearbox: Gearbox;
  manner: string;
  car: string;
  days: string;
  speaks: string;
  paint: "blue" | "yellow" | "white" | "grey";
}[] = [
  {
    id: "runa",
    name: "Runa Aasen",
    gearbox: "manual",
    manner: "Quiet. Lets you find the biting point yourself.",
    car: "Blue hatchback, five gears",
    days: "Monday to Thursday",
    speaks: "English, Norwegian",
    paint: "blue",
  },
  {
    id: "nabil",
    name: "Nabil Haddad",
    gearbox: "manual",
    manner: "Good with nerves. Stops for a breather before you ask.",
    car: "Yellow small car, five gears",
    days: "Wednesday to Saturday",
    speaks: "English, Arabic, French",
    paint: "yellow",
  },
  {
    id: "yunseo",
    name: "Yun-seo Baek",
    gearbox: "automatic",
    manner: "Explains once, clearly, then draws it on the window.",
    car: "White city car, electric",
    days: "Tuesday to Saturday",
    speaks: "English, Korean",
    paint: "white",
  },
  {
    id: "caetano",
    name: "Caetano Reis",
    gearbox: "automatic",
    manner: "Teaches parking like a card trick. You will get it.",
    car: "Grey estate, hybrid",
    days: "Monday to Friday, evenings too",
    speaks: "English, Portuguese",
    paint: "grey",
  },
];
