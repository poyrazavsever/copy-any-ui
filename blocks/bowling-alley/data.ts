export const HOUSE = {
  name: "Pinfold Lanes",
  street: "88 Lido Road",
  town: "Harbrook",
  phone: "01632 960284",
  mail: "hello@pinfoldlanes.example",
} as const;

/* Tonight */

export const HOURS = [16, 17, 18, 19, 20, 21, 22] as const;
export const CLOSES = 23;
export const LANES = 12;
export const MOST_ON_A_LANE = 6;
export const PRICE = {
  /** A lane for an hour, in pence, before and from 18:00. */
  early: 2400,
  late: 3400,
  evening: 18,
  adultShoes: 250,
  childShoes: 150,
} as const;

/** One row an hour, one character a lane. x is taken. */
export const TAKEN: Record<number, string> = {
  16: "...x....x...",
  17: "..xx....xx..",
  18: "xxxx.x..xx.x",
  19: "xxx.xx.xxxxx",
  20: "xxxxxx.xx.xx",
  21: "x.xx...xx.x.",
  22: "..x.....x...",
};

export const isTaken = (lane: number, hour: number) => TAKEN[hour]?.[lane - 1] !== ".";

/** How many hours in a row are free from here, three at most. */
export function freeHours(lane: number, hour: number) {
  let free = 0;
  while (free < 3 && hour + free < CLOSES && !isTaken(lane, hour + free)) free++;
  return free;
}

export const lanePrice = (hour: number, length: number) =>
  Array.from({ length }, (_, i) =>
    hour + i < PRICE.evening ? PRICE.early : PRICE.late,
  ).reduce<number>((sum, price) => sum + price, 0);

export const pounds = (pence: number, exact = false) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: exact || pence % 100 !== 0 ? 2 : 0,
  }).format(pence / 100);

export const clock = (hour: number) => `${hour}:00`;

/* Birthdays */

export const PARTY = { least: 6, most: 12, childPrice: 1650 } as const;

/* Leagues: three games a night, a point a game and a fourth for the higher total. */

export const TEAMS = [
  "Gutter Press",
  "The Late Shift",
  "Spare Parts",
  "Lido Swimmers",
  "Rented Shoes",
  "Post Room",
] as const;
export type Team = (typeof TEAMS)[number];

export interface Match {
  home: Team;
  away: Team;
  points: readonly [number, number];
  pins: readonly [number, number];
}

const match = (home: number, away: number, a: number, pinsA: number, pinsB: number): Match => ({
  home: TEAMS[home - 1],
  away: TEAMS[away - 1],
  points: [a, 4 - a],
  pins: [pinsA, pinsB],
});

export const NIGHTS: readonly { date: string; matches: readonly Match[] }[] = [
  {
    date: "1 Dec",
    matches: [match(1, 6, 3, 1842, 1790), match(2, 5, 4, 1911, 1688), match(3, 4, 2, 1804, 1797)],
  },
  {
    date: "8 Dec",
    matches: [match(6, 4, 1, 1755, 1829), match(5, 3, 0, 1702, 1866), match(1, 2, 3, 1898, 1871)],
  },
  {
    date: "15 Dec",
    matches: [match(2, 6, 3, 1880, 1776), match(3, 1, 1, 1781, 1853), match(4, 5, 3, 1822, 1745)],
  },
  {
    date: "22 Dec",
    matches: [match(6, 5, 2, 1748, 1761), match(1, 4, 2, 1836, 1840), match(2, 3, 3, 1924, 1817)],
  },
  {
    date: "5 Jan",
    matches: [match(3, 6, 3, 1839, 1772), match(4, 2, 1, 1801, 1887), match(5, 1, 1, 1733, 1858)],
  },
];

export function leagueTable() {
  return TEAMS.map((team) => {
    const nights = NIGHTS.flatMap(({ date, matches }) =>
      matches
        .filter((m) => m.home === team || m.away === team)
        .map((m) => {
          const us = m.home === team ? 0 : 1;
          return {
            date,
            against: us === 0 ? m.away : m.home,
            points: m.points[us],
            lost: m.points[1 - us],
            pins: m.pins[us],
          };
        }),
    );
    return {
      team,
      nights,
      points: nights.reduce((sum, night) => sum + night.points, 0),
      pins: nights.reduce((sum, night) => sum + night.pins, 0),
    };
  }).sort((a, b) => b.points - a.points || b.pins - a.pins);
}

/* Kitchen */

export const FOOD = [
  {
    title: "Hot",
    items: [
      { name: "Smash burger", note: "Two thin patties, pickles, mustard", price: 950 },
      { name: "Hot dog with onions", note: "Pork or carrot, both smoked here", price: 700 },
      { name: "Pizza for the lane", note: "Cut in twelve, so nobody argues", price: 1600 },
      { name: "Chips and gravy", note: "Twice fried, one bowl or two forks", price: 450 },
    ],
  },
  {
    title: "Cold",
    items: [
      { name: "Cherry shake", note: "Real cherries, proper ice cream", price: 550 },
      { name: "Oat shake", note: "Banana and peanut, no milk in it", price: 575 },
      { name: "Lemonade", note: "Made every morning, sharp", price: 350 },
      { name: "Half of pale ale", note: "From two streets away, 4.1%", price: 320 },
    ],
  },
] as const;

/* Way there */

export const OPEN = [
  { days: "Monday to Thursday", hours: "16:00 to 23:00" },
  { days: "Friday", hours: "16:00 to 23:00" },
  { days: "Saturday", hours: "10:00 to 23:00" },
  { days: "Sunday", hours: "10:00 to 21:00" },
] as const;
