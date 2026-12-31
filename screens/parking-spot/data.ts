export type Park = {
  id: string;
  name: string;
  /** Minutes on foot to the museum. */
  walk: number;
  /** Cents for one hour. */
  price: number;
  /** Where its sign stands on the map, in parts of its width and height. */
  x: number;
  y: number;
  /** One line per level: bays A1 to A6, then B1 to B6. x is taken, . is free. */
  levels: string[];
};

export const PARKS: Park[] = [
  {
    id: "museum",
    name: "Museum Garage",
    walk: 1,
    price: 400,
    x: 0.66,
    y: 0.44,
    levels: ["xxxxxxxxxxxx", "xxxxxxxxxxxx"],
  },
  {
    id: "tannery",
    name: "Old Tannery",
    walk: 4,
    price: 280,
    x: 0.36,
    y: 0.5,
    levels: ["xxxxxxxx.xxx", ".xx.xxxx.x.x", "x..xx.x.x..x"],
  },
  {
    id: "harbour",
    name: "Harbour Street",
    walk: 6,
    price: 320,
    x: 0.84,
    y: 0.76,
    levels: ["xxx.xxxxxxxx", "xxxxx.xxxx.x"],
  },
  {
    id: "linden",
    name: "Linden Yard",
    walk: 11,
    price: 160,
    x: 0.13,
    y: 0.8,
    levels: ["x.x..x..x...", "..x....x.x.."],
  },
];

export const SIDE = 6;
export const bayName = (bay: number) => `${bay < SIDE ? "A" : "B"}${(bay % SIDE) + 1}`;

const freeOn = (level: string) => [...level].filter((bay) => bay === ".").length;
export const freeIn = (park: Park) => park.levels.reduce((sum, level) => sum + freeOn(level), 0);

/** Where the car is, or where it is about to be. Levels count from 0. */
export type Spot = { park: string; level: number; bay?: number };
export const SPOT: Spot = { park: "tannery", level: 1, bay: 8 };

/** Minutes. The sample car came at 14:00 for two hours, and it is 14:36 now. */
export const PARKED = { from: 14 * 60, booked: 120, used: 36 };
export const LONGEST = 240;
export const STEP = 15;

export const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`;
export const costOf = (park: Park, minutes: number) => euros((park.price * minutes) / 60);

const two = (n: number) => String(n).padStart(2, "0");
/** 960 is 16:00. */
export const clock = (minutes: number) => `${Math.floor(minutes / 60) % 24}:${two(minutes % 60)}`;

/** Hours and minutes while there is more than an hour, then minutes and seconds. */
export function leftWords(seconds: number) {
  if (seconds >= 3600) return { number: clock(Math.floor(seconds / 60)), word: "hours left" };
  return { number: `${Math.floor(seconds / 60)}:${two(seconds % 60)}`, word: "minutes left" };
}
