import type { Shape } from "./shapes";

export type Mood = "crisp" | "soft" | "deep";
export type Food = "alone" | "fish" | "cheese" | "ham";

export type Wine = {
  id: string;
  grape: string;
  /** The name on the shelf ticket, short enough for a narrow slot. */
  short: string;
  place: string;
  maker: [string, string];
  words: string;
  /** Pence for a 125 ml glass, and for a bottle to take home. */
  glass: number;
  home: number;
  /** Glasses left in tonight's bottle. A full one holds six. */
  left: number;
  mood: Mood;
  /** How well it goes with the food, 0 to 3, and why. */
  food: Record<Food, [number, string]>;
  shape: Shape;
  /** Colours of the drawing: empty glass, glass with wine behind it, wine in your glass, foil. */
  look: { empty: string; full: string; wine: string; foil: string };
  /** How far the label is turned away while the bottle waits, in degrees. */
  turned: number;
};

const darkGlass = { empty: "#3f7d5c", full: "#12392b" };
const leafGlass = { empty: "#bfd6ac", full: "#b9ba45" };

export const wines: Wine[] = [
  {
    id: "riesling",
    grape: "Riesling",
    short: "Riesling",
    place: "Mosel, Germany",
    maker: ["Lindner", "& Kessl"],
    words:
      "Green apple and wet slate. A touch of sugar, and enough bite that you hardly notice it.",
    glass: 700,
    home: 2100,
    left: 5,
    mood: "crisp",
    food: {
      alone: [3, "Light in alcohol and lively. It is the one we pour ourselves after work."],
      fish: [2, "It is good with smoke: the apple wakes up the trout."],
      cheese: [3, "That touch of sugar is just what a salty, nutty cheese asks for."],
      ham: [3, "Salty ham and a wine with a little sweetness. Old friends."],
    },
    shape: "flute",
    look: { ...leafGlass, wine: "#ece08a", foil: "#0f3d2e" },
    turned: 58,
  },
  {
    id: "gamay",
    grape: "Gamay",
    short: "Gamay",
    place: "Morgon, Beaujolais, France",
    maker: ["Petit", "Ardoux"],
    words: "Cherries and a little pepper, with hardly any grip. We serve it slightly cool.",
    glass: 650,
    home: 2000,
    left: 5,
    mood: "soft",
    food: {
      alone: [3, "Juicy and easy. It does not need a plate beside it."],
      fish: [1, "A red that is light enough for smoked trout, if you let us cool it."],
      cheese: [2, "Soft enough to leave the cheese its say."],
      ham: [3, "Cured ham and cool Gamay is supper in half of Lyon."],
    },
    shape: "slope",
    look: { ...darkGlass, wine: "#a3123f", foil: "#a8123e" },
    turned: -62,
  },
  {
    id: "rose",
    grape: "Grenache rosé",
    short: "Rosé",
    place: "Provence, France",
    maker: ["Mas", "Coquille"],
    words: "Pale, dry and salty at the edge. Strawberries, but only the smell of them.",
    glass: 600,
    home: 1600,
    left: 3,
    mood: "crisp",
    food: {
      alone: [2, "Cold, dry and gone before you know it."],
      fish: [2, "Dry and a little salty, so it is happy next to fish."],
      cheese: [1, "It will do, though the cheese is the louder of the two."],
      ham: [2, "Dry pink wine and ham: simple, and it works."],
    },
    shape: "square",
    look: { empty: "#e4ecea", full: "#f3b3a4", wine: "#f5b5a5", foil: "#e8604c" },
    turned: 52,
  },
  {
    id: "touriga",
    grape: "Touriga Nacional",
    short: "Touriga",
    place: "Douro, Portugal",
    maker: ["Irmãos", "Falcato"],
    words: "Dark plums and violets. Full and warm, and firm enough to want something to eat.",
    glass: 650,
    home: 1900,
    left: 4,
    mood: "deep",
    food: {
      alone: [1, "Big on its own, so take your time with it. Or order the olives."],
      fish: [0, "Honestly, it is too strong for the trout. Have the beans with it instead."],
      cheese: [2, "A firm red for a firm cheese."],
      ham: [2, "Salt softens its grip, so the ham does it good."],
    },
    shape: "square",
    look: { ...darkGlass, wine: "#6a0f33", foil: "#16231f" },
    turned: -55,
  },
  {
    id: "albarino",
    grape: "Albariño",
    short: "Albariño",
    place: "Rías Baixas, Spain",
    maker: ["Casa", "Marola"],
    words: "Lemon, peach skin and sea air. Dry, bright and gone too quickly.",
    glass: 650,
    home: 1800,
    left: 3,
    mood: "crisp",
    food: {
      alone: [2, "Bright enough to start an evening on its own."],
      fish: [3, "It grows beside the Atlantic and it has always been drunk with fish."],
      cheese: [1, "It will refresh you between bites more than it will match."],
      ham: [1, "Fine with ham, better with the olives."],
    },
    shape: "flute",
    look: { ...leafGlass, wine: "#f0e6a0", foil: "#2450a8" },
    turned: 64,
  },
  {
    id: "nebbiolo",
    grape: "Nebbiolo",
    short: "Nebbiolo",
    place: "Langhe, Piedmont, Italy",
    maker: ["Fratelli", "Bassino"],
    words: "Looks pale, is not. Roses, sour cherry and a grip like strong tea.",
    glass: 950,
    home: 3200,
    left: 4,
    mood: "deep",
    food: {
      alone: [2, "One to sit with. It changes in the glass for a good half hour."],
      fish: [0, "Honestly, keep it away from the fish. Have the cheese with it instead."],
      cheese: [3, "Aged cheese rounds off its grip. This is the pair on the list."],
      ham: [3, "The fat in the ham and the grip in the wine cancel each other out."],
    },
    shape: "slope",
    look: { ...darkGlass, wine: "#9a2b2f", foil: "#d9b23c" },
    turned: -50,
  },
  {
    id: "rkatsiteli",
    grape: "Rkatsiteli",
    short: "Rkatsiteli",
    place: "Kakheti, Georgia",
    maker: ["Three", "Quinces"],
    words: "White grapes left on their skins, so it is amber. Dried apricot, tea and a dry finish.",
    glass: 800,
    home: 2500,
    left: 5,
    mood: "deep",
    food: {
      alone: [2, "Never had an amber wine? Start here, and start slowly."],
      fish: [2, "It has the body of a red and the freshness of a white, so smoke suits it."],
      cheese: [2, "Nutty wine, nutty cheese."],
      ham: [2, "Dry enough to cut straight through the fat."],
    },
    shape: "square",
    look: { empty: "#e7ecdf", full: "#dd8a2c", wine: "#e39532", foil: "#0f3d2e" },
    turned: 56,
  },
  {
    id: "chenin",
    grape: "Chenin Blanc",
    short: "Chenin",
    place: "Vouvray, Loire, France",
    maker: ["Atelier", "Fauvet"],
    words: "Ripe pear, quince and a little honey, though it is dry. Round, with a clean end.",
    glass: 750,
    home: 2300,
    left: 6,
    mood: "soft",
    food: {
      alone: [2, "Round and calm. A good glass for a long talk."],
      fish: [3, "It has enough body for smoked fish and enough freshness after it."],
      cheese: [3, "Pear and cheese, only the pear is in the glass."],
      ham: [1, "The ham is a little salty for it. It still tastes good."],
    },
    shape: "slope",
    look: { ...leafGlass, wine: "#ecd479", foil: "#f0c419" },
    turned: -58,
  },
];

export const FIRST = 1;

export type Plate = { id: string; name: string; what: string; pence: number; suits: string[] };

export const plates: Plate[] = [
  {
    id: "loaf",
    name: "Brown loaf",
    what: "Cut when you order, with salted butter",
    pence: 450,
    suits: ["gamay", "touriga", "chenin", "rose"],
  },
  {
    id: "olives",
    name: "Green olives",
    what: "With orange peel and fennel seed",
    pence: 400,
    suits: ["albarino", "rose", "touriga", "rkatsiteli"],
  },
  {
    id: "beans",
    name: "White beans",
    what: "Lemon, parsley and a lot of good oil",
    pence: 700,
    suits: ["albarino", "touriga", "rkatsiteli"],
  },
  {
    id: "trout",
    name: "Smoked trout",
    what: "Pickled cucumber, rye crisps",
    pence: 950,
    suits: ["chenin", "albarino", "riesling", "rose"],
  },
  {
    id: "cheese",
    name: "Hard mountain cheese",
    what: "Aged eighteen months, with walnuts",
    pence: 850,
    suits: ["nebbiolo", "riesling", "chenin", "rkatsiteli"],
  },
  {
    id: "ham",
    name: "Cured ham",
    what: "Sliced thin, nothing else on the plate",
    pence: 900,
    suits: ["gamay", "riesling", "nebbiolo"],
  },
];

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
