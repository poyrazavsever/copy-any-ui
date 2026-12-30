import type { ImageSource } from "expo-image";

export type Extra = { id: string; name: string; cents: number };
export type Dish = {
  id: string;
  name: string;
  /** What is in it, short enough for the menu. */
  note: string;
  about: string;
  /** In cents, so sums never drift. */
  cents: number;
  warm: boolean;
  picture: ImageSource;
  extras: Extra[];
};

const AVOCADO: Extra = { id: "avocado", name: "Half an avocado", cents: 180 };
const EGG: Extra = { id: "egg", name: "Soft egg", cents: 120 };
const SEEDS: Extra = { id: "seeds", name: "Toasted seeds", cents: 90 };
const BREAD: Extra = { id: "bread", name: "Rye bread", cents: 140 };

export const DISHES: Dish[] = [
  {
    id: "garden",
    name: "Garden bowl",
    note: "Corn, feta, pomegranate",
    about: "Green leaves with corn, feta and pomegranate. Cucumber and tomato on the side.",
    cents: 1150,
    warm: false,
    picture: require("./pictures/garden.webp"),
    extras: [AVOCADO, EGG, SEEDS],
  },
  {
    id: "caesar",
    name: "Chicken Caesar",
    note: "Hard cheese, croutons",
    about: "Grilled chicken, crisp lettuce and big shavings of hard cheese, with croutons.",
    cents: 1280,
    warm: false,
    picture: require("./pictures/caesar.webp"),
    extras: [EGG, AVOCADO, BREAD],
  },
  {
    id: "clams",
    name: "Clam ribbons",
    note: "Wide noodles, tomato",
    about: "Wide noodles in a tomato broth, with clams and mussels opened in the pan.",
    cents: 1420,
    warm: true,
    picture: require("./pictures/clams.webp"),
    extras: [BREAD, SEEDS],
  },
  {
    id: "saffron",
    name: "Saffron carrots",
    note: "Olives, beetroot",
    about: "Carrots cooked slowly with saffron and tomato, black olives and beetroot.",
    cents: 1090,
    warm: true,
    picture: require("./pictures/saffron.webp"),
    extras: [SEEDS, EGG, BREAD],
  },
];

/** One bowl in the basket, with the extras it was ordered with. */
export type Line = { dish: string; extras: string[] };

/** The sample order: replace with what your basket holds. */
export const BASKET: Line[] = [{ dish: "caesar", extras: [] }];
export const PICKED: Record<string, string[]> = { garden: ["avocado"] };
export const READY_AT = "12:40";

export const priceOf = (dish: Dish, extras: string[]) =>
  dish.extras.reduce((sum, one) => (extras.includes(one.id) ? sum + one.cents : sum), dish.cents);

export const totalOf = (lines: Line[]) =>
  lines.reduce((sum, line) => {
    const dish = DISHES.find((one) => one.id === line.dish);
    return dish ? sum + priceOf(dish, line.extras) : sum;
  }, 0);

/** 1150 becomes €11.50 */
export const money = (cents: number) => `€${(cents / 100).toFixed(2)}`;
export const bowls = (count: number) => (count === 1 ? "1 bowl" : `${count} bowls`);
