export type GoodId =
  | "tulip"
  | "yellow"
  | "coral"
  | "anemone"
  | "ranunculus"
  | "buttercup"
  | "poppy"
  | "eucalyptus"
  | "pilea"
  | "aloe"
  | "fern"
  | "snake";
export type Good = { id: GoodId; name: string; cents: number; plant?: boolean; picture: number };
/** How many of each. */
export type Basket = Partial<Record<GoodId, number>>;

/** Flowers by the stem, plants in their pot. */
export const GOODS: Good[] = [
  { id: "tulip", name: "Red tulip", cents: 250, picture: require("./pictures/tulip.webp") },
  { id: "yellow", name: "Yellow tulip", cents: 250, picture: require("./pictures/yellow.webp") },
  { id: "coral", name: "Coral tulip", cents: 280, picture: require("./pictures/orange.webp") },
  { id: "anemone", name: "Anemone", cents: 300, picture: require("./pictures/anemone.webp") },
  { id: "ranunculus", name: "Ranunculus", cents: 350, picture: require("./pictures/butter.webp") },
  {
    id: "buttercup",
    name: "Buttercup",
    cents: 320,
    picture: require("./pictures/ranunculus.webp"),
  },
  { id: "poppy", name: "Poppy", cents: 200, picture: require("./pictures/poppy.webp") },
  {
    id: "eucalyptus",
    name: "Eucalyptus",
    cents: 400,
    picture: require("./pictures/eucalyptus.webp"),
  },
  {
    id: "pilea",
    name: "Pilea",
    cents: 1450,
    plant: true,
    picture: require("./pictures/pilea.webp"),
  },
  { id: "aloe", name: "Aloe", cents: 1200, plant: true, picture: require("./pictures/aloe.webp") },
  { id: "fern", name: "Fern", cents: 1600, plant: true, picture: require("./pictures/fern.webp") },
  {
    id: "snake",
    name: "Snake plant",
    cents: 1800,
    plant: true,
    picture: require("./pictures/snake.webp"),
  },
];

export const SHOP = { day: "Friday 8 May", hour: 17, float: 15000 };
/** What lies on the counter when the sample opens. */
export const BASKET: Basket = { tulip: 5, anemone: 3, eucalyptus: 1 };

export type Sale = { hour: number; cash: boolean; basket: Basket };
/** What has been sold since seven, by hour. Every figure of the evening comes from this list. */
export const SALES: Sale[] = [
  { hour: 7, cash: true, basket: { tulip: 6, poppy: 3 } },
  { hour: 7, cash: false, basket: { yellow: 10 } },
  { hour: 8, cash: false, basket: { tulip: 15, pilea: 1 } },
  { hour: 8, cash: true, basket: { anemone: 5, coral: 5 } },
  { hour: 9, cash: false, basket: { fern: 1, ranunculus: 4 } },
  { hour: 10, cash: true, basket: { poppy: 7, eucalyptus: 2 } },
  { hour: 11, cash: false, basket: { aloe: 2, tulip: 5 } },
  { hour: 12, cash: false, basket: { tulip: 10, anemone: 6, snake: 1 } },
  { hour: 12, cash: true, basket: { yellow: 7, buttercup: 5 } },
  { hour: 13, cash: true, basket: { coral: 5, eucalyptus: 3 } },
  { hour: 14, cash: false, basket: { pilea: 1, poppy: 5 } },
  { hour: 15, cash: false, basket: { ranunculus: 10, fern: 1 } },
  { hour: 16, cash: false, basket: { tulip: 20, pilea: 2, eucalyptus: 4 } },
  { hour: 16, cash: true, basket: { anemone: 9, buttercup: 5 } },
  { hour: 17, cash: false, basket: { tulip: 15, snake: 2, ranunculus: 7 } },
  { hour: 17, cash: true, basket: { yellow: 10, coral: 10 } },
];

export const sum = (all: number[]) => all.reduce((a, b) => a + b, 0);
export const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`;
export const count = (basket: Basket) => sum(Object.values(basket));
export const total = (basket: Basket) =>
  sum(GOODS.map((good) => good.cents * (basket[good.id] ?? 0)));
export const takings = (sales: Sale[]) => sum(sales.map((sale) => total(sale.basket)));

/** Everything the drawer holds, in cents, large to small. */
export const MONEY = [5000, 2000, 1000, 500, 200, 100, 50, 20, 10];

/** The fewest notes and coins that make this sum. */
export function pieces(cents: number) {
  const out: { value: number; key: string }[] = [];
  let left = cents;
  for (const value of MONEY)
    for (let n = 0; left >= value; n++) {
      out.push({ value, key: `${value}-${n}` });
      left -= value;
    }
  return out;
}
