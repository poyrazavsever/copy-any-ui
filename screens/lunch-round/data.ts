import type { ImageSource } from "expo-image";

export type Dish = {
  id: string;
  /** Two lines on the menu, one everywhere else. */
  name: [string, string];
  inside: string;
  cents: number;
  picture: ImageSource;
};

/** What the kitchen cooks today. */
export const DISHES: Dish[] = [
  {
    id: "caesar",
    name: ["Chicken", "Caesar"],
    inside: "Romaine, grilled chicken, tomato, hard cheese, yoghurt dressing",
    cents: 1240,
    picture: require("./pictures/caesar.webp"),
  },
  {
    id: "salmon",
    name: ["Herb", "salmon"],
    inside: "Quinoa, broccoli, roast sweet potato, parsley, almonds",
    cents: 1560,
    picture: require("./pictures/salmon.webp"),
  },
  {
    id: "clams",
    name: ["Pasta with", "clams"],
    inside: "Wide ribbons, clams and mussels in a tomato and chilli broth",
    cents: 1480,
    picture: require("./pictures/clams.webp"),
  },
  {
    id: "garden",
    name: ["Autumn", "salad"],
    inside: "Green leaves, pomegranate, sweetcorn, white cheese, cucumber",
    cents: 1120,
    picture: require("./pictures/garden.webp"),
  },
];

/** The one who holds the phone. They pay the kitchen, the others pay them back. */
export const ME = "You";
export const PEOPLE = [ME, "Jonas", "Wren", "Tobi", "Sunniva", "Bastian"];

/** Who takes which dish. Nobody in here means: has not picked yet. */
export type Picks = Record<string, string | undefined>;
export const PICKS: Picks = { Jonas: "caesar", Wren: "clams", Tobi: "clams", Sunniva: "salmon" };
/** What you have picked when the app opens on a later page. */
export const MY_PICK = "caesar";

export const DELIVERY = 450;

/** Hours and minutes of today; your server sends the real ones. */
export const TIMES = { now: "11:03", close: "11:15", ride: "11:56" };
export const STOPS = [
  { name: "Cooked", at: "11:35" },
  { name: "Packed", at: "11:45" },
  { name: "On the bike", at: "11:50" },
  { name: "Door", at: "12:05" },
];

const minutes = (time: string) => {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  return hour * 60 + minute;
};
export const between = (from: string, to: string) => minutes(to) - minutes(from);

/** How far along the stops lunch is at `time`: 2.4 is a good third of the way from stop 2 to 3. */
export function along(time: string) {
  const next = STOPS.findIndex((stop) => minutes(stop.at) > minutes(time));
  const to = STOPS[next];
  const from = STOPS[next - 1];
  if (!to) return STOPS.length - 1;
  if (!from) return 0;
  return next - 1 + between(from.at, time) / between(from.at, to.at);
}

export const money = (cents: number) => `€${(cents / 100).toFixed(2)}`;
export const nameOf = (dish: Dish) => dish.name.join(" ");
export const dishOf = (id: string | undefined) => DISHES.find((dish) => dish.id === id);

export type Share = { who: string; dish: Dish; cents: number };

/** One sum each: the dish and an equal part of the delivery. Odd cents go to the first names. */
export function split(picks: Picks): Share[] {
  const eating = PEOPLE.flatMap((who) => {
    const dish = dishOf(picks[who]);
    return dish ? [{ who, dish }] : [];
  });
  const part = Math.floor(DELIVERY / eating.length);
  const odd = DELIVERY % eating.length;
  return eating.map(({ who, dish }, index) => ({
    who,
    dish,
    cents: dish.cents + part + (index < odd ? 1 : 0),
  }));
}

export const sum = (shares: Share[]) => shares.reduce((all, one) => all + one.cents, 0);
