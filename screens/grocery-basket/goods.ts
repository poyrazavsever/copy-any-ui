/** What is on the market list. Prices are in cents, so sums stay exact. */
export const GOODS = [
  {
    id: "tomato",
    name: "Tomato",
    price: 80,
    per: "each",
    picture: require("./pictures/tomato.webp"),
    ratio: 440 / 435,
    scale: 0.94,
  },
  {
    id: "broccoli",
    name: "Broccoli",
    price: 190,
    per: "each",
    picture: require("./pictures/brocc.webp"),
    ratio: 520 / 387,
    scale: 1.12,
  },
  {
    id: "aubergine",
    name: "Aubergine",
    price: 150,
    per: "each",
    picture: require("./pictures/aub.webp"),
    ratio: 520 / 327,
    scale: 1.08,
  },
  {
    id: "lemon",
    name: "Lemon",
    price: 60,
    per: "each",
    picture: require("./pictures/lemon.webp"),
    ratio: 320 / 360,
    scale: 0.82,
  },
  {
    id: "pepper",
    name: "Pepper",
    price: 120,
    per: "each",
    picture: require("./pictures/orpep.webp"),
    ratio: 433 / 460,
    scale: 1,
  },
  {
    id: "carrots",
    name: "Carrots",
    price: 70,
    per: "for two",
    picture: require("./pictures/carrot.webp"),
    ratio: 520 / 328,
    scale: 1.08,
  },
  {
    id: "beetroot",
    name: "Beetroot",
    price: 90,
    per: "each",
    picture: require("./pictures/beet.webp"),
    ratio: 399 / 460,
    scale: 1,
  },
  {
    id: "cucumbers",
    name: "Cucumbers",
    price: 160,
    per: "for two",
    picture: require("./pictures/cuke.webp"),
    ratio: 520 / 494,
    scale: 1.02,
  },
];

export type Good = (typeof GOODS)[number];
/** How many of each, by id. */
export type Basket = Record<string, number>;

export const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`;
