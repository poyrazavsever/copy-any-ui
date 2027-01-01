import { colors } from "./theme";

export type PotId = "trip" | "bikes" | "rain";

export type Pot = {
  id: PotId;
  name: string;
  /** All sums in whole euros. */
  goal: number;
  saved: number;
  /** What you put in every Friday. */
  weekly: number;
  color: string;
  pale: string;
};

export type Friend = { name: string; pot: PotId; weekly: number; joined: boolean; color: string };

export type Plan = { pots: Pot[]; friends: Friend[]; roundUp: boolean };

export const FIRST: Plan = {
  pots: [
    {
      id: "trip",
      name: "Summer trip",
      goal: 900,
      saved: 620,
      weekly: 15,
      color: colors.brick,
      pale: colors.brickPale,
    },
    {
      id: "bikes",
      name: "Two bikes",
      goal: 480,
      saved: 150,
      weekly: 10,
      color: colors.teal,
      pale: colors.tealPale,
    },
    {
      id: "rain",
      name: "Rainy days",
      goal: 300,
      saved: 225,
      weekly: 5,
      color: colors.gold,
      pale: colors.goldPale,
    },
  ],
  friends: [
    { name: "Jonas", pot: "trip", weekly: 10, joined: true, color: colors.brickPale },
    { name: "Elif", pot: "bikes", weekly: 5, joined: true, color: colors.tealPale },
  ],
  roundUp: true,
};

/** What rounding up brings in a usual week, and where it goes. */
export const ROUND_UP = { weekly: 3, pot: "rain" as PotId };

/** The Friday the sample starts from: 12 March 2027. */
const START = Date.UTC(2027, 2, 12);
const WEEK = 7 * 24 * 60 * 60 * 1000;
const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );

/** Everything that lands in a pot each week: yours, your friends' and the rounded cents. */
export const pace = ({ pots, friends, roundUp }: Plan, id: PotId) =>
  (pots.find((pot) => pot.id === id)?.weekly ?? 0) +
  friends.reduce((all, one) => all + (one.joined && one.pot === id ? one.weekly : 0), 0) +
  (roundUp && ROUND_UP.pot === id ? ROUND_UP.weekly : 0);

export const weeksLeft = (left: number, weekly: number) =>
  left <= 0 ? 0 : weekly > 0 ? Math.ceil(left / weekly) : null;

export const arrival = (left: number, weekly: number) => {
  const weeks = weeksLeft(left, weekly);
  if (weeks === null) return "no date yet";
  if (weeks === 0) return "is full";
  const day = new Date(START + weeks * WEEK);
  return `by ${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]}`;
};

export const euros = (sum: number) => `€${String(sum).replace(/\B(?=(\d{3})+$)/g, ",")}`;

export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
