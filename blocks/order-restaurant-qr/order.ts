export type Extra = { name: string; pence: number };
export type Dish = {
  id: string;
  name: string;
  text: string;
  pence: number;
  contains: string[];
  veg?: boolean;
  hot?: boolean;
  cooking?: string[];
  sides?: string[];
  extras?: Extra[];
};
export type Category = { id: string; name: string; dishes: Dish[] };

const SIDES = ["Coal potatoes", "Tomato salad", "Buttered greens (milk)"];
const SAUCE = { name: "Green chilli sauce", pence: 150 };
const FETA = { name: "Feta crumbs (milk)", pence: 180 };
const EGG = { name: "Fried egg (egg)", pence: 175 };

export const MENU: Category[] = [
  {
    id: "small",
    name: "Small plates",
    dishes: [
      {
        id: "flatbread",
        name: "Charred flatbread",
        text: "Whipped feta, burnt honey",
        pence: 650,
        contains: ["gluten", "milk"],
        veg: true,
      },
      {
        id: "padron",
        name: "Padrón peppers",
        text: "Blistered, flaky salt. Now and then a hot one",
        pence: 600,
        contains: [],
        veg: true,
      },
      {
        id: "prawns",
        name: "Prawns in chilli butter",
        text: "Four, shell on, with bread for the butter",
        pence: 1150,
        contains: ["crustaceans", "gluten", "milk"],
        hot: true,
      },
      {
        id: "aubergine",
        name: "Smoked aubergine",
        text: "Tahini, pomegranate, mint",
        pence: 750,
        contains: ["sesame"],
        veg: true,
      },
    ],
  },
  {
    id: "coals",
    name: "Coals",
    dishes: [
      {
        id: "steak",
        name: "Flat iron steak",
        text: "220 g, rested, with one side",
        pence: 1950,
        contains: [],
        cooking: ["Rare", "Medium rare", "Medium", "Well done"],
        sides: SIDES,
        extras: [SAUCE, EGG, FETA],
      },
      {
        id: "ribs",
        name: "Lamb ribs",
        text: "Cumin salt, lemon, pickled chilli, with one side",
        pence: 1700,
        contains: [],
        hot: true,
        sides: SIDES,
        extras: [SAUCE, FETA],
      },
      {
        id: "chicken",
        name: "Half chicken",
        text: "Buttermilk brine, red pepper glaze, with one side",
        pence: 1650,
        contains: ["milk"],
        sides: SIDES,
        extras: [SAUCE, FETA],
      },
      {
        id: "bream",
        name: "Whole sea bream",
        text: "On the bone, olives and capers, with one side",
        pence: 1875,
        contains: ["fish"],
        sides: SIDES,
      },
      {
        id: "hispi",
        name: "Hispi cabbage",
        text: "Black garlic, hazelnuts, brown butter",
        pence: 1350,
        contains: ["milk", "nuts"],
        veg: true,
        extras: [EGG, FETA],
      },
    ],
  },
  {
    id: "sides",
    name: "Sides",
    dishes: [
      {
        id: "potatoes",
        name: "Coal potatoes",
        text: "Garlic oil, rosemary",
        pence: 475,
        contains: [],
        veg: true,
      },
      {
        id: "tomato",
        name: "Tomato salad",
        text: "Red onion, parsley, sumac",
        pence: 525,
        contains: [],
        veg: true,
      },
      {
        id: "greens",
        name: "Buttered greens",
        text: "Whatever the market had this morning",
        pence: 450,
        contains: ["milk"],
        veg: true,
      },
    ],
  },
  {
    id: "sweet",
    name: "Sweet",
    dishes: [
      {
        id: "cheesecake",
        name: "Burnt cheesecake",
        text: "One slice, sour cherries",
        pence: 725,
        contains: ["egg", "gluten", "milk"],
        veg: true,
      },
      {
        id: "pineapple",
        name: "Grilled pineapple",
        text: "Lime, chilli sugar, coconut ice",
        pence: 650,
        contains: [],
        veg: true,
        hot: true,
      },
    ],
  },
  {
    id: "drinks",
    name: "Drinks",
    dishes: [
      {
        id: "lemonade",
        name: "House lemonade",
        text: "Lemon, bay leaf, soda",
        pence: 395,
        contains: [],
        veg: true,
      },
      {
        id: "red",
        name: "Garnacha, a glass",
        text: "Red, 175 ml, served slightly cool",
        pence: 680,
        contains: ["sulphites"],
      },
    ],
  },
];

export const GUESTS = ["Nuria", "Bashir", "Linnea"] as const;
/** The guest holding this phone. */
export const ME = 0;
/** Owner of a dish: the place of a guest in GUESTS, or the whole table. */
export type Owner = number | "table";

/** draft, then sliding under the pass, being cooked, carried out, served. */
export type Stage = "draft" | "sending" | "kitchen" | "way" | "table";
export type Line = {
  id: number;
  name: string;
  detail: string;
  count: number;
  /** For all of them together. */
  pence: number;
  owner: Owner;
  stage: Stage;
};

export const START: Line[] = [
  {
    id: 1,
    name: "House lemonade",
    detail: "",
    count: 1,
    pence: 395,
    owner: 2,
    stage: "way",
  },
  {
    id: 2,
    name: "Charred flatbread",
    detail: "",
    count: 1,
    pence: 650,
    owner: "table",
    stage: "table",
  },
  {
    id: 3,
    name: "Padrón peppers",
    detail: "",
    count: 1,
    pence: 600,
    owner: "table",
    stage: "table",
  },
  {
    id: 4,
    name: "Flat iron steak",
    detail: "Medium rare, coal potatoes",
    count: 1,
    pence: 1950,
    owner: 0,
    stage: "draft",
  },
  {
    id: 5,
    name: "Lamb ribs",
    detail: "Tomato salad",
    count: 1,
    pence: 1700,
    owner: 1,
    stage: "draft",
  },
  {
    id: 6,
    name: "Hispi cabbage",
    detail: "Note: butter on the side",
    count: 1,
    pence: 1350,
    owner: 2,
    stage: "draft",
  },
];

export type Action =
  | { type: "add"; line: Omit<Line, "id" | "stage"> }
  | { type: "remove"; id: number }
  | { type: "move"; ids: number[]; stage: Stage };

export function reduce(lines: Line[], action: Action): Line[] {
  if (action.type === "add") {
    const id = Math.max(0, ...lines.map((l) => l.id)) + 1;
    return [...lines, { ...action.line, id, stage: "draft" }];
  }
  if (action.type === "remove") {
    return lines.filter((l) => l.id !== action.id || l.stage !== "draft");
  }
  const { ids, stage } = action;
  const moved = lines.filter((l) => ids.includes(l.id)).map((l) => ({ ...l, stage }));
  // What has just come out of the kitchen is listed first.
  if (stage === "way") return [...moved, ...lines.filter((l) => !ids.includes(l.id))];
  return lines.map((l) => (ids.includes(l.id) ? { ...l, stage } : l));
}

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
export const dishes = (n: number) => `${n} ${n === 1 ? "dish" : "dishes"}`;
export const plates = (lines: Line[]) => lines.reduce((n, l) => n + l.count, 0);
export const sum = (lines: Line[]) => lines.reduce((n, l) => n + l.pence, 0);

/** Whole pence only: what does not divide goes to the first people, a penny each. */
export function split(pence: number, people: number) {
  const each = Math.floor(pence / people);
  const over = pence - each * people;
  return Array.from({ length: people }, (_, i) => each + (i < over ? 1 : 0));
}

export function settle(lines: Line[]) {
  const sent = lines.filter((l) => l.stage !== "draft" && l.stage !== "sending");
  const bill = sum(sent);
  const shared = sum(sent.filter((l) => l.owner === "table"));
  const own = GUESTS.map((_, i) => sum(sent.filter((l) => l.owner === i)));
  const ofShared = split(shared, GUESTS.length);
  return {
    bill,
    shared,
    own,
    ofShared,
    parts: own.map((p, i) => p + ofShared[i]),
    equal: split(bill, GUESTS.length),
  };
}
