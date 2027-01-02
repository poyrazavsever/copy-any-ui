/** The fleet, the season and the sums. Replace this file with your own booking data. */

export const phone = { label: "01632 960284", href: "tel:+441632960284" };

/** A skipper costs this much for the week, and sleeps on board in one berth. */
export const skipperFee = 1190;

export const people = { min: 1, max: 8 };

export type Boat = {
  id: string;
  name: string;
  feet: number;
  berths: number;
  /** Price of a June week in pounds. */
  price: number;
  /** One sign for each week of the season: x is booked, . is free. */
  diary: string;
};

export const fleet: Boat[] = [
  {
    id: "linnet",
    name: "Linnet",
    feet: 28,
    berths: 4,
    price: 1080,
    diary: "..x..x.xx.xxxxxx.x...",
  },
  {
    id: "petrel",
    name: "Petrel",
    feet: 29,
    berths: 4,
    price: 1140,
    diary: ".x...xx.x.xxxxxxxx..x",
  },
  {
    id: "samphire",
    name: "Samphire",
    feet: 32,
    berths: 5,
    price: 1390,
    diary: "...x.x..xxxx.xxxx..x.",
  },
  {
    id: "fulmar",
    name: "Fulmar",
    feet: 35,
    berths: 6,
    price: 1680,
    diary: "x....xx..xxxxxxx.x...",
  },
  {
    id: "halcyon",
    name: "Halcyon",
    feet: 36,
    berths: 6,
    price: 1760,
    diary: "..x.x..x.xxxx.xxx...x",
  },
  {
    id: "tern",
    name: "Little Tern",
    feet: 37,
    berths: 6,
    price: 1840,
    diary: ".....x.xxx.xxxxxxx.x.",
  },
  {
    id: "marram",
    name: "Marram",
    feet: 41,
    berths: 8,
    price: 2260,
    diary: ".x..x.x.xxxxxxxx.x...",
  },
  {
    id: "bonaventure",
    name: "Bonaventure",
    feet: 43,
    berths: 8,
    price: 2390,
    diary: "x..x..xx.xxx.xxxx.x..",
  },
  {
    id: "kittiwake",
    name: "Kittiwake",
    feet: 46,
    berths: 9,
    price: 2780,
    diary: "...x.xx.x.xxxxxxxx...",
  },
];

const months = ["Jan", "Feb", "Mar", "Apr", "May", "June", "July", "Aug", "Sept", "Oct"];
const day = 24 * 60 * 60 * 1000;
const firstSaturday = Date.UTC(2027, 4, 1);

/** What a week costs next to a June week, by month. */
const season: Record<number, number> = { 4: 0.85, 5: 1, 6: 1.2, 7: 1.25, 8: 0.9 };

export type Week = { id: number; label: string; rate: number };

/** Saturday to Saturday, from the first of May to late September. */
export const weeks: Week[] = Array.from({ length: 21 }, (_, id) => {
  const from = new Date(firstSaturday + id * 7 * day);
  const to = new Date(from.getTime() + 7 * day);
  const sameMonth = from.getUTCMonth() === to.getUTCMonth();
  const start = sameMonth
    ? `${from.getUTCDate()}`
    : `${from.getUTCDate()} ${months[from.getUTCMonth()]}`;
  return {
    id,
    label: `${start} to ${to.getUTCDate()} ${months[to.getUTCMonth()]}`,
    rate: season[from.getUTCMonth()],
  };
});

export type Search = { week: number; people: number; skipper: boolean };
export type Offer = Boat & { total: number };

/** The boats left for a search, the cheapest first. */
export function findBoats({ week, people: crew, skipper }: Search): Offer[] {
  const berths = crew + (skipper ? 1 : 0);
  return fleet
    .filter((boat) => boat.diary[week] === "." && boat.berths >= berths)
    .map((boat) => ({
      ...boat,
      total: Math.round((boat.price * weeks[week].rate) / 10) * 10 + (skipper ? skipperFee : 0),
    }))
    .sort((a, b) => a.total - b.total);
}

/** The closest week that still has a boat, the later one when two are as close. */
export function nearestFreeWeek(search: Search): Week | undefined {
  return weeks
    .filter((week) => findBoats({ ...search, week: week.id }).length > 0)
    .sort((a, b) => Math.abs(a.id - search.week) - Math.abs(b.id - search.week) || b.id - a.id)[0];
}

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
