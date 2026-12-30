/** The week on the board. Replace this file with your own dishes, or load the same shape from a database. */
export type Shape =
  | "aubergine"
  | "bean"
  | "carrot"
  | "cheese"
  | "courgette"
  | "egg"
  | "fish"
  | "leaf"
  | "lemon"
  | "meat"
  | "mushroom"
  | "onion"
  | "pasta"
  | "peas"
  | "potato"
  | "rice"
  | "tomato";

export const ALLERGENS = {
  Ce: "Celery",
  Eg: "Egg",
  Fi: "Fish",
  Gl: "Gluten",
  Mi: "Milk",
  Mu: "Mustard",
  Nu: "Nuts",
  Se: "Sesame",
  Su: "Sulphites",
} as const;
export type Allergen = keyof typeof ALLERGENS;
export const allergenKeys = Object.keys(ALLERGENS) as Allergen[];

export type Dish = {
  id: string;
  name: string;
  words: string;
  price: string;
  shapes: [Shape, Shape, Shape];
  has: Allergen[];
  gone: boolean;
};
export type SoupColour = "tomato" | "green" | "yellow";
export type Soup = {
  name: string;
  words: string;
  price: string;
  colour: SoupColour;
  has: Allergen[];
};
export type Day = { short: string; name: string; dishes: Dish[]; soup: Soup };

export const PLACE = "The Long Spoon";
export const ADDRESS = "8 Weir Row";
export const HOURS = "12 to 3";
export const TODAY = 3;
export const NAME_MAX = 20;

const dish = (
  id: string,
  name: string,
  price: string,
  words: string,
  shapes: Dish["shapes"],
  has = "",
  gone = false,
): Dish => ({
  id,
  name,
  price,
  words,
  shapes,
  has: has.split(" ").filter(Boolean) as Allergen[],
  gone,
});

export const WEEK: Day[] = [
  {
    short: "Mon",
    name: "Monday",
    dishes: [
      dish(
        "m1",
        "Sausage & peas",
        "12",
        "Pork sausage, crushed peas, mustard potatoes",
        ["meat", "peas", "potato"],
        "Gl Mu",
      ),
      dish(
        "m2",
        "Mushroom rice",
        "11",
        "Chestnut mushrooms, brown rice, soft egg",
        ["mushroom", "rice", "egg"],
        "Eg",
      ),
      dish(
        "m3",
        "Smoked haddock",
        "14",
        "With buttered potatoes and a poached egg",
        ["fish", "potato", "egg"],
        "Eg Fi Mi",
      ),
      dish(
        "m4",
        "Carrot fritters",
        "10",
        "Grated carrot, spring onion, lemon yoghurt",
        ["carrot", "onion", "lemon"],
        "Eg Gl Mi",
      ),
      dish(
        "m5",
        "Pasta & greens",
        "11",
        "Rigatoni, courgette, plenty of hard cheese",
        ["pasta", "courgette", "cheese"],
        "Gl Mi",
      ),
    ],
    soup: {
      name: "Potato & leek",
      words: "with bread and butter",
      price: "6",
      colour: "yellow",
      has: ["Gl", "Mi"],
    },
  },
  {
    short: "Tue",
    name: "Tuesday",
    dishes: [
      dish("t1", "Lemon chicken", "13", "Roast thigh, half a lemon, new potatoes", [
        "meat",
        "lemon",
        "potato",
      ]),
      dish(
        "t2",
        "Fish cakes",
        "12",
        "Salmon and potato, with a leaf salad",
        ["fish", "potato", "leaf"],
        "Eg Fi Gl Mu",
      ),
      dish("t3", "Stuffed tomato", "11", "Filled with rice, onion and herbs", [
        "tomato",
        "rice",
        "onion",
      ]),
      dish(
        "t4",
        "Bean stew",
        "10",
        "White beans, carrot, celery, toast",
        ["bean", "carrot", "leaf"],
        "Ce Gl",
      ),
      dish(
        "t5",
        "Cheese omelette",
        "10",
        "Three eggs, mature cheese, green salad",
        ["egg", "cheese", "leaf"],
        "Eg Mi Mu",
      ),
    ],
    soup: {
      name: "Carrot & ginger",
      words: "with bread and butter",
      price: "6",
      colour: "tomato",
      has: ["Gl", "Mi"],
    },
  },
  {
    short: "Wed",
    name: "Wednesday",
    dishes: [
      dish(
        "w1",
        "Beef & onions",
        "15",
        "Slow-cooked beef, sweet onion, mash",
        ["meat", "onion", "potato"],
        "Ce Mi Su",
      ),
      dish(
        "w2",
        "Grilled sardines",
        "13",
        "On toast, with tomato and lemon",
        ["fish", "tomato", "lemon"],
        "Fi Gl",
      ),
      dish(
        "w3",
        "Courgette tart",
        "11",
        "Courgette, egg and cheese in short pastry",
        ["courgette", "egg", "cheese"],
        "Eg Gl Mi",
      ),
      dish(
        "w4",
        "Pea risotto",
        "12",
        "Peas, risotto rice, hard cheese",
        ["peas", "rice", "cheese"],
        "Ce Mi",
      ),
      dish(
        "w5",
        "Aubergine bake",
        "11",
        "Aubergine, tomato, melted cheese",
        ["aubergine", "tomato", "cheese"],
        "Mi",
      ),
    ],
    soup: {
      name: "Pea & mint",
      words: "with bread and butter",
      price: "6",
      colour: "green",
      has: ["Gl", "Mi"],
    },
  },
  {
    short: "Thu",
    name: "Thursday",
    dishes: [
      dish(
        "h1",
        "Baked hake",
        "15",
        "On tomatoes, with lemon and parsley",
        ["fish", "tomato", "lemon"],
        "Fi",
      ),
      dish(
        "h2",
        "Lamb & beans",
        "16",
        "Slow shoulder, white beans, rosemary",
        ["meat", "bean", "leaf"],
        "Ce Su",
        true,
      ),
      dish(
        "h3",
        "Roast aubergine",
        "12",
        "With tomato, rice and toasted almonds",
        ["aubergine", "tomato", "rice"],
        "Nu",
      ),
      dish(
        "h4",
        "Mushroom pasta",
        "12",
        "Fresh pasta, mushrooms, hard cheese",
        ["mushroom", "pasta", "cheese"],
        "Eg Gl Mi",
      ),
      dish(
        "h5",
        "Carrot salad",
        "9.50",
        "Carrot, lemon and sesame, soft egg",
        ["carrot", "lemon", "egg"],
        "Eg Se",
      ),
    ],
    soup: {
      name: "Tomato & fennel",
      words: "with bread and butter",
      price: "6",
      colour: "tomato",
      has: ["Gl", "Mi"],
    },
  },
  {
    short: "Fri",
    name: "Friday",
    dishes: [
      dish(
        "f1",
        "Fried haddock",
        "15",
        "In batter, with boiled potatoes and lemon",
        ["fish", "potato", "lemon"],
        "Fi Gl",
      ),
      dish(
        "f2",
        "Meatballs",
        "13",
        "Beef, tomato sauce, rigatoni",
        ["meat", "tomato", "pasta"],
        "Ce Eg Gl",
      ),
      dish(
        "f3",
        "Onion tart",
        "11",
        "Slow onions, egg and cheese, short pastry",
        ["onion", "egg", "cheese"],
        "Eg Gl Mi",
      ),
      dish(
        "f4",
        "Rice & greens",
        "10",
        "Fried rice, peas, egg, sesame",
        ["rice", "peas", "egg"],
        "Eg Se",
      ),
      dish(
        "f5",
        "Beans on toast",
        "9.50",
        "White beans, tomato and sage",
        ["bean", "tomato", "leaf"],
        "Gl",
      ),
    ],
    soup: {
      name: "Mushroom",
      words: "with bread and butter",
      price: "6",
      colour: "yellow",
      has: ["Gl", "Mi"],
    },
  },
  {
    short: "Sat",
    name: "Saturday",
    dishes: [
      dish(
        "s1",
        "Roast chicken",
        "16",
        "With carrots, onions and gravy",
        ["meat", "carrot", "onion"],
        "Ce Gl",
      ),
      dish("s2", "Baked trout", "15", "Whole trout, lemon, herbs", ["fish", "lemon", "leaf"], "Fi"),
      dish(
        "s3",
        "Mushroom pie",
        "13",
        "Mushroom and onion, potato top",
        ["mushroom", "onion", "potato"],
        "Ce Mi",
      ),
      dish(
        "s4",
        "Tomato salad",
        "10",
        "Tomatoes, raw onion, white cheese",
        ["tomato", "onion", "cheese"],
        "Mi",
      ),
      dish(
        "s5",
        "Eggs & aubergine",
        "11",
        "Fried aubergine, two eggs, herbs",
        ["egg", "aubergine", "leaf"],
        "Eg",
      ),
    ],
    soup: {
      name: "Courgette & basil",
      words: "with bread and butter",
      price: "6",
      colour: "green",
      has: ["Gl", "Mi"],
    },
  },
];

/** "9.5" becomes "£9.50", "12" stays "£12", anything that is not a price gives "". */
export function money(raw: string) {
  const text = raw.trim().replace(",", ".");
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(text)) return "";
  const n = Number(text);
  return `£${Number.isInteger(n) ? n : n.toFixed(2)}`;
}

/** Advance widths of Rubik 800 in thousandths of an em, so a name can be sized before the page has drawn it. */
const LOWER = [
  606, 646, 606, 646, 609, 467, 650, 667, 304, 324, 614, 305, 927, 658, 626, 646, 646, 486, 572,
  500, 657, 612, 853, 609, 617, 571,
];
const UPPER = [
  735, 719, 718, 728, 653, 632, 736, 759, 346, 686, 689, 611, 842, 730, 727, 691, 727, 707, 680,
  652, 736, 710, 843, 715, 695, 672,
];
const OTHER: Record<string, number> = {
  " ": 199,
  "&": 763,
  "'": 253,
  ",": 291,
  ".": 298,
  "-": 474,
  "£": 739,
};
export const TRACK = -0.03;

export function ems(text: string) {
  let sum = 0;
  for (const c of text.normalize("NFD").replace(/\p{M}/gu, "")) {
    const a = c.charCodeAt(0);
    sum += (LOWER[a - 97] ?? UPPER[a - 65] ?? OTHER[c] ?? 720) / 1000 + TRACK;
  }
  return sum;
}

/** Room a price needs after its name, gap included. */
export const priceEms = (price: string) => (price ? ems(price) + 0.3 : 0);
