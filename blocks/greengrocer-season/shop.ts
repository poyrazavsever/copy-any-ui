export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** The month the shop is in, 0 to 11. The page opens here, and only this month can be ordered. */
export const NOW = 8;

/** Sold by weight in halves of a kilo, or one at a time. */
type Unit = "kg" | "each" | "punnet" | "bunch";

export type Produce = {
  name: string;
  /** For one kilo or one piece. */
  pence: number;
  unit: Unit;
  /** How it is packed in a crate. */
  pack: "big" | "heap" | "small" | "row" | "slim";
  color: string;
  /** Months it is picked in a cool northern country such as Britain, 1 to 12, in order. */
  picked: number[];
  /** Months it still comes out of the cold store. */
  kept?: number[];
};

const make = <K extends string>(all: Record<K, Produce>) => all;

export const PRODUCE = make({
  rhubarb: {
    name: "Rhubarb",
    pence: 480,
    unit: "kg",
    pack: "slim",
    color: "#e0486c",
    picked: [1, 2, 3, 4, 5, 6],
  },
  broccoli: {
    name: "Purple broccoli",
    pence: 520,
    unit: "kg",
    pack: "row",
    color: "#6b3f86",
    picked: [2, 3, 4],
  },
  spring: {
    name: "Spring onions",
    pence: 90,
    unit: "bunch",
    pack: "slim",
    color: "#5da53f",
    picked: [3, 4, 5, 6, 7, 8, 9, 10],
  },
  asparagus: {
    name: "Asparagus",
    pence: 350,
    unit: "bunch",
    pack: "slim",
    color: "#6d9c33",
    picked: [4, 5, 6],
  },
  radish: {
    name: "Radishes",
    pence: 120,
    unit: "bunch",
    pack: "heap",
    color: "#e3345f",
    picked: [4, 5, 6, 7, 8, 9, 10],
  },
  potato: {
    name: "New potatoes",
    pence: 240,
    unit: "kg",
    pack: "small",
    color: "#c89d55",
    picked: [5, 6, 7],
  },
  lettuce: {
    name: "Lettuce",
    pence: 110,
    unit: "each",
    pack: "big",
    color: "#7cbb35",
    picked: [5, 6, 7, 8, 9, 10],
  },
  strawberry: {
    name: "Strawberries",
    pence: 280,
    unit: "punnet",
    pack: "small",
    color: "#e52f3d",
    picked: [5, 6, 7, 8, 9],
  },
  cherry: {
    name: "Cherries",
    pence: 880,
    unit: "kg",
    pack: "small",
    color: "#a81438",
    picked: [6, 7, 8],
  },
  peas: {
    name: "Peas in the pod",
    pence: 460,
    unit: "kg",
    pack: "heap",
    color: "#4f9a35",
    picked: [6, 7, 8],
  },
  courgette: {
    name: "Courgettes",
    pence: 240,
    unit: "kg",
    pack: "row",
    color: "#3c7a3a",
    picked: [6, 7, 8, 9, 10],
  },
  tomato: {
    name: "Tomatoes",
    pence: 320,
    unit: "kg",
    pack: "heap",
    color: "#e5402a",
    picked: [6, 7, 8, 9, 10],
  },
  raspberry: {
    name: "Raspberries",
    pence: 220,
    unit: "punnet",
    pack: "small",
    color: "#d82a5b",
    picked: [6, 7, 8, 9, 10],
  },
  aubergine: {
    name: "Aubergines",
    pence: 100,
    unit: "each",
    pack: "row",
    color: "#5d2a6b",
    picked: [7, 8, 9, 10],
  },
  plum: {
    name: "Plums",
    pence: 360,
    unit: "kg",
    pack: "heap",
    color: "#7b3390",
    picked: [8, 9],
  },
  corn: {
    name: "Sweetcorn",
    pence: 60,
    unit: "each",
    pack: "row",
    color: "#f4c01e",
    picked: [8, 9, 10],
  },
  apple: {
    name: "Apples",
    pence: 240,
    unit: "kg",
    pack: "heap",
    color: "#d5382f",
    picked: [8, 9, 10],
    kept: [11, 12, 1, 2, 3],
  },
  pear: {
    name: "Pears",
    pence: 260,
    unit: "kg",
    pack: "heap",
    color: "#a9b92e",
    picked: [9, 10],
    kept: [11, 12, 1],
  },
  squash: {
    name: "Squash",
    pence: 180,
    unit: "each",
    pack: "big",
    color: "#ef7c1c",
    picked: [9, 10],
    kept: [11, 12, 1],
  },
  beetroot: {
    name: "Beetroot",
    pence: 180,
    unit: "kg",
    pack: "heap",
    color: "#8c1b4c",
    picked: [6, 7, 8, 9, 10, 11],
    kept: [12, 1, 2, 3],
  },
  carrot: {
    name: "Carrots",
    pence: 140,
    unit: "kg",
    pack: "row",
    color: "#f28524",
    picked: [6, 7, 8, 9, 10, 11],
    kept: [12, 1, 2, 3, 4],
  },
  cabbage: {
    name: "Red cabbage",
    pence: 160,
    unit: "each",
    pack: "big",
    color: "#8a2f74",
    picked: [9, 10, 11, 12],
    kept: [1, 2],
  },
  leek: {
    name: "Leeks",
    pence: 280,
    unit: "kg",
    pack: "row",
    color: "#3f8a55",
    picked: [9, 10, 11, 12, 1, 2, 3, 4],
  },
  parsnip: {
    name: "Parsnips",
    pence: 220,
    unit: "kg",
    pack: "row",
    color: "#cfb06a",
    picked: [9, 10, 11, 12, 1, 2, 3],
  },
  sprout: {
    name: "Sprouts",
    pence: 260,
    unit: "kg",
    pack: "small",
    color: "#6aa336",
    picked: [10, 11, 12, 1, 2],
  },
  savoy: {
    name: "Savoy cabbage",
    pence: 140,
    unit: "each",
    pack: "big",
    color: "#2f7d46",
    picked: [10, 11, 12, 1, 2, 3],
  },
  cauliflower: {
    name: "Cauliflower",
    pence: 170,
    unit: "each",
    pack: "big",
    color: "#c9bd8d",
    picked: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
});

export type ProduceId = keyof typeof PRODUCE;
export const PRODUCE_IDS = Object.keys(PRODUCE) as ProduceId[];

/** The eight crates of each month, January first. */
export const CRATES: ProduceId[][] = [
  ["rhubarb", "leek", "parsnip", "savoy", "apple", "beetroot", "sprout", "carrot"],
  ["rhubarb", "broccoli", "leek", "parsnip", "cauliflower", "savoy", "apple", "carrot"],
  ["rhubarb", "broccoli", "leek", "cauliflower", "spring", "apple", "beetroot", "savoy"],
  ["rhubarb", "asparagus", "radish", "broccoli", "leek", "spring", "cauliflower", "carrot"],
  ["rhubarb", "asparagus", "radish", "lettuce", "spring", "potato", "strawberry", "cauliflower"],
  ["strawberry", "cherry", "asparagus", "peas", "lettuce", "potato", "courgette", "rhubarb"],
  ["strawberry", "cherry", "raspberry", "peas", "courgette", "tomato", "potato", "carrot"],
  ["plum", "raspberry", "corn", "tomato", "courgette", "aubergine", "lettuce", "beetroot"],
  ["corn", "tomato", "plum", "pear", "squash", "aubergine", "apple", "courgette"],
  ["squash", "apple", "pear", "corn", "beetroot", "leek", "sprout", "cabbage"],
  ["squash", "apple", "pear", "parsnip", "leek", "sprout", "cabbage", "carrot"],
  ["sprout", "parsnip", "cabbage", "leek", "carrot", "pear", "apple", "savoy"],
];

/** Same crates, but whatever stays in season keeps its place, so only the others have to tip. */
export const STALL: ProduceId[][] = (() => {
  const out: ProduceId[][] = [];
  out[NOW] = CRATES[NOW];
  const follow = (from: number, to: number) => {
    const wanted = CRATES[to];
    const fresh = wanted.filter((id) => !out[from].includes(id));
    out[to] = out[from].map((id) => (wanted.includes(id) ? id : (fresh.shift() as ProduceId)));
  };
  for (let m = NOW + 1; m < 12; m++) follow(m - 1, m);
  for (let m = NOW - 1; m >= 0; m--) follow(m + 1, m);
  return out;
})();

export const isKept = (id: ProduceId, month: number) =>
  Boolean((PRODUCE[id] as Produce).kept?.includes(month + 1));

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

export const per = (unit: Unit) =>
  unit === "kg" ? "a kilo" : unit === "each" ? "each" : `a ${unit}`;

export const weight = (grams: number) => (grams < 1000 ? `${grams} g` : `${grams / 1000} kg`);

/* ---------- things that go in the bag ---------- */

/** One press of the plus button is one step: half a kilo, or one piece. */
export type Item = { id: string; name: string; step: number; unit: Unit | "box" };

export const produceItem = (id: ProduceId): Item => {
  const p = PRODUCE[id];
  return { id, name: p.name, step: p.unit === "kg" ? p.pence / 2 : p.pence, unit: p.unit };
};

export const amount = (item: Item, qty: number) => {
  if (item.unit === "kg") return weight(qty * 500);
  if (item.unit === "punnet") return qty === 1 ? "1 punnet" : `${qty} punnets`;
  if (item.unit === "bunch") return qty === 1 ? "1 bunch" : `${qty} bunches`;
  return String(qty);
};

/* ---------- tonight ---------- */

export type Dish = {
  id: string;
  name: string;
  time: string;
  serves: string;
  parts: { id: ProduceId; qty: number }[];
  steps: string[];
  cupboard: string;
};

export const DISHES: Dish[] = [
  {
    id: "fritters",
    name: "Corn fritters",
    time: "25 minutes",
    serves: "for two",
    parts: [
      { id: "corn", qty: 2 },
      { id: "courgette", qty: 1 },
      { id: "tomato", qty: 1 },
    ],
    steps: [
      "Cut the corn off the cob. Grate the courgettes, salt them and squeeze them dry.",
      "Stir both into two eggs and 100 g of flour. Fry in spoonfuls until brown on each side.",
      "Chop the tomatoes with salt and oil, and spoon them over the top.",
    ],
    cupboard: "two eggs, 100 g flour, oil, salt",
  },
  {
    id: "traybake",
    name: "Squash tray bake",
    time: "55 minutes",
    serves: "for four",
    parts: [
      { id: "squash", qty: 1 },
      { id: "aubergine", qty: 2 },
      { id: "tomato", qty: 1 },
    ],
    steps: [
      "Heat the oven to 200°C. Cut the squash and aubergines into pieces the size of a walnut.",
      "Toss with plenty of oil, salt and cumin. Roast for 25 minutes.",
      "Add the tomatoes whole and roast for 15 more, until they burst.",
    ],
    cupboard: "olive oil, cumin, salt, bread for the juice",
  },
  {
    id: "crumble",
    name: "Orchard crumble",
    time: "1 hour",
    serves: "for six",
    parts: [
      { id: "apple", qty: 1 },
      { id: "pear", qty: 1 },
      { id: "plum", qty: 1 },
    ],
    steps: [
      "Heat the oven to 180°C. Peel and slice the apples and pears, and stone the plums.",
      "Rub 125 g of cold butter into 200 g of flour, then stir in 100 g of sugar.",
      "Fruit in the dish, crumble on top. Bake for 40 minutes, until it bubbles at the edge.",
    ],
    cupboard: "200 g flour, 125 g butter, 100 g sugar",
  },
];

export const dishTotal = (d: Dish) =>
  d.parts.reduce((n, p) => n + produceItem(p.id).step * p.qty, 0);

/* ---------- fruit box ---------- */

export const HOUSEHOLDS = [
  { id: "one", label: "1", people: "one person", pence: 600 },
  { id: "two", label: "2", people: "two people", pence: 950 },
  { id: "four", label: "4", people: "four people", pence: 1700 },
  { id: "six", label: "6", people: "six people", pence: 2600 },
] as const;

export const BANANA_PENCE = 25;

/** Amounts per household, in grams, punnets or pieces. `rate` is pence for 1000 g or for one. */
export const BOX = [
  { name: "Apples", unit: "g", rate: PRODUCE.apple.pence, qty: [500, 1000, 2000, 3000] },
  { name: "Pears", unit: "g", rate: PRODUCE.pear.pence, qty: [500, 1000, 1500, 2500] },
  { name: "Plums", unit: "g", rate: PRODUCE.plum.pence, qty: [250, 500, 1000, 1500] },
  { name: "Raspberries", unit: "punnet", rate: PRODUCE.raspberry.pence, qty: [1, 1, 2, 3] },
  { name: "Bananas", unit: "each", rate: BANANA_PENCE, qty: [3, 5, 8, 12] },
] as const;

export const loose = (h: number) =>
  BOX.reduce((n, r) => n + (r.unit === "g" ? (r.rate * r.qty[h]) / 1000 : r.rate * r.qty[h]), 0);

/* ---------- pickup and bike ---------- */

export const BIKE = 250;
export const BIKE_FREE = 2500;

export const DAYS = ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export type Day = (typeof DAYS)[number];
export type Way = "pickup" | "bike";

export const daysFor = (way: Way) => DAYS.filter((d) => way === "pickup" || d !== "Sunday");

export const timesFor = (way: Way, day: Day) => {
  if (way === "bike") return ["10:00 to 12:00", "16:00 to 18:00"];
  return day === "Sunday" ? ["9:00 to 13:00"] : ["7:30 to 12:00", "12:00 to 18:00"];
};
