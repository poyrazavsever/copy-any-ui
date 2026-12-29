/** Every price, time and phone number on the page comes from here. */
export const PHONE = "01632 960 147";
export const TEL = "tel:+441632960147";

export type Door = "shut" | "locked";
export type Key = "inside" | "lost";
export type Hour = "day" | "night";
export type Answers = { door?: Door; key?: Key; hour?: Hour };

export const OPEN: Record<Door, number> = { shut: 69, locked: 95 };
export const NEW_LOCK = 50;
export const NIGHT = 30;
export const NIGHT_MINUTES = 10;
export const DAY_FROM = 7;
export const DAY_TO = 19;

const DOORS: Door[] = ["shut", "locked"];
const KEYS: Key[] = ["inside", "lost"];
const HOURS: Hour[] = ["day", "night"];

export const price = (door: Door, key: Key, hour: Hour) =>
  OPEN[door] + (key === "lost" ? NEW_LOCK : 0) + (hour === "night" ? NIGHT : 0);

/** The lowest and highest price still possible with the answers given so far. */
export function range({ door, key, hour }: Answers): [number, number] {
  const all = (door ? [door] : DOORS).flatMap((d) =>
    (key ? [key] : KEYS).flatMap((k) => (hour ? [hour] : HOURS).map((h) => price(d, k, h))),
  );
  return [Math.min(...all), Math.max(...all)];
}

export const rangeText = (answers: Answers) => {
  const [low, high] = range(answers);
  return low === high ? `£${low}` : `£${low} to £${high}`;
};

export const ROWS: { door: Door; key: Key; name: string; work: string }[] = [
  { door: "shut", key: "inside", name: "Shut, key inside", work: "We open it. Your lock stays." },
  { door: "shut", key: "lost", name: "Shut, key lost", work: "We open it and fit a new lock." },
  {
    door: "locked",
    key: "inside",
    name: "Locked, key inside",
    work: "We pick it. Your lock stays.",
  },
  {
    door: "locked",
    key: "lost",
    name: "Locked, key lost",
    work: "We pick it and fit a new lock.",
  },
];

export const DISTRICTS = [
  { name: "Old Town", minutes: 15 },
  { name: "Harbour", minutes: 20 },
  { name: "Station", minutes: 20 },
  { name: "Northfield", minutes: 25 },
  { name: "Mill Lane", minutes: 30 },
  { name: "Upper Heath", minutes: 40 },
];
