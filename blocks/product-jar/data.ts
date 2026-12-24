export const PRICE = 12;
export const MONTHLY = 10.2;
export const SHIPPING = 4;
export const FREE_FROM = 3;

export type Heat = {
  name: string;
  lead: string;
  chili: string;
  /** Grams in one jar: oil, shallots, garlic, chili, Sichuan pepper, soy and salt. Always 190. */
  grams: number[];
};

export const heats: Heat[] = [
  {
    name: "Mild",
    lead: "All of the crunch and hardly any burn. Children have been seen stealing it.",
    chili: "Sweet paprika flakes",
    grams: [96, 40, 28, 10, 4, 12],
  },
  {
    name: "Warm",
    lead: "A glow that turns up late and leaves politely. Fine on eggs before nine.",
    chili: "Mild red chili",
    grams: [92, 38, 26, 18, 5, 11],
  },
  {
    name: "Hot",
    lead: "Red chili, fried slowly with shallots and garlic until it snaps. You will notice it.",
    chili: "Red chili",
    grams: [86, 36, 24, 28, 6, 10],
  },
  {
    name: "Very hot",
    lead: "Bird’s eye chili joins in. Keep plain rice close and your hands off your face.",
    chili: "Bird’s eye chili",
    grams: [80, 33, 22, 38, 8, 9],
  },
  {
    name: "Too hot",
    lead: "We made this one for a bet. Half a teaspoon, then wait a full minute.",
    chili: "Habanero and bird’s eye",
    grams: [72, 30, 19, 52, 9, 8],
  },
];

export const parts = (heat: number) =>
  [
    "Rapeseed oil",
    "Shallots",
    "Garlic",
    heats[heat].chili,
    "Sichuan pepper",
    "Soy sauce and salt",
  ].map((name, i) => ({ name, grams: heats[heat].grams[i] }));

export const dishes = [
  {
    id: "egg",
    name: "On a fried egg",
    text: "One spoon while the pan is still hot, so the edges soak it up.",
  },
  {
    id: "noodles",
    name: "Through noodles",
    text: "Two spoons, a splash of the cooking water and a lot of spring onion.",
  },
  {
    id: "ice",
    name: "Over vanilla ice cream",
    text: "Half a spoon and some salt. Trust us once, then decide.",
  },
] as const;

export type Dish = (typeof dishes)[number]["id"];

export const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);
