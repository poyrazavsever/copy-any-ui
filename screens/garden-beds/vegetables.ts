export type VegId =
  | "carrot"
  | "beet"
  | "kale"
  | "pea"
  | "onion"
  | "courgette"
  | "lettuce"
  | "radish"
  | "bean"
  | "leek";
type Months = [first: number, last: number];

export type Vegetable = {
  id: VegId;
  name: string;
  many: string;
  /** Centimetres from row to row, and from plant to plant in the row. */
  row: number;
  apart: number;
  /** Months outdoors in a small garden in middle Europe, 1 to 12. A harvest may run over new year. */
  sow?: Months;
  plant?: Months;
  harvest: Months;
  /** Weeks in the bed until the first ones are ready. */
  weeks: number;
  water: string;
};

export const VEGETABLES: Vegetable[] = [
  {
    id: "carrot",
    name: "Carrot",
    many: "Carrots",
    row: 25,
    apart: 4,
    sow: [3, 7],
    harvest: [6, 11],
    weeks: 14,
    water: "Once a week, but a lot",
  },
  {
    id: "beet",
    name: "Beet",
    many: "Beets",
    row: 30,
    apart: 10,
    sow: [4, 7],
    harvest: [7, 10],
    weeks: 13,
    water: "Evenly, or the roots split",
  },
  {
    id: "kale",
    name: "Kale",
    many: "Kale",
    row: 50,
    apart: 40,
    sow: [5, 6],
    plant: [6, 7],
    harvest: [10, 2],
    weeks: 20,
    water: "Twice a week when it is dry",
  },
  {
    id: "pea",
    name: "Pea",
    many: "Peas",
    row: 40,
    apart: 5,
    sow: [3, 5],
    harvest: [6, 7],
    weeks: 13,
    water: "Most while they flower",
  },
  {
    id: "onion",
    name: "Onion",
    many: "Onions",
    row: 25,
    apart: 10,
    plant: [3, 4],
    harvest: [7, 8],
    weeks: 17,
    water: "Stop when the leaves turn yellow",
  },
  {
    id: "courgette",
    name: "Courgette",
    many: "Courgettes",
    row: 90,
    apart: 90,
    plant: [5, 6],
    harvest: [7, 10],
    weeks: 8,
    water: "Every other day, on the ground",
  },
  {
    id: "lettuce",
    name: "Lettuce",
    many: "Lettuce",
    row: 30,
    apart: 30,
    sow: [3, 7],
    plant: [4, 8],
    harvest: [5, 10],
    weeks: 8,
    water: "In the morning, not on the leaves",
  },
  {
    id: "radish",
    name: "Radish",
    many: "Radishes",
    row: 20,
    apart: 4,
    sow: [3, 9],
    harvest: [4, 10],
    weeks: 4,
    water: "Keep them moist, or they get hot",
  },
  {
    id: "bean",
    name: "Bush bean",
    many: "Bush beans",
    row: 40,
    apart: 8,
    sow: [5, 7],
    harvest: [7, 10],
    weeks: 9,
    water: "More once they flower",
  },
  {
    id: "leek",
    name: "Leek",
    many: "Leeks",
    row: 30,
    apart: 15,
    plant: [5, 7],
    harvest: [9, 3],
    weeks: 20,
    water: "Twice a week when it is dry",
  },
];
export const veg = (id: VegId) =>
  VEGETABLES.find((one) => one.id === id) ?? (VEGETABLES[0] as Vegetable);

const pair = (a: VegId, b: VegId) => [a, b].sort().join("+");
/** What gardeners commonly say about neighbours. Rules of thumb, not laws. */
const GOOD = new Set([
  pair("carrot", "onion"),
  pair("carrot", "leek"),
  pair("carrot", "pea"),
  pair("carrot", "radish"),
  pair("carrot", "lettuce"),
  pair("beet", "onion"),
  pair("beet", "lettuce"),
  pair("beet", "bean"),
  pair("beet", "kale"),
  pair("kale", "pea"),
  pair("kale", "bean"),
  pair("kale", "lettuce"),
  pair("pea", "radish"),
  pair("pea", "lettuce"),
  pair("lettuce", "onion"),
  pair("lettuce", "radish"),
  pair("bean", "radish"),
  pair("bean", "lettuce"),
  pair("bean", "courgette"),
  pair("courgette", "onion"),
  pair("kale", "leek"),
]);
const BAD = new Set([
  pair("onion", "pea"),
  pair("onion", "bean"),
  pair("leek", "pea"),
  pair("leek", "bean"),
  pair("onion", "leek"),
  pair("bean", "pea"),
  pair("beet", "leek"),
]);
export const neighbours = (a: VegId, b: VegId): "good" | "bad" | "fine" =>
  GOOD.has(pair(a, b)) ? "good" : BAD.has(pair(a, b)) ? "bad" : "fine";

export const inMonths = (months: Months | undefined, month: number) =>
  months !== undefined &&
  (months[0] <= months[1]
    ? month >= months[0] && month <= months[1]
    : month >= months[0] || month <= months[1]);
