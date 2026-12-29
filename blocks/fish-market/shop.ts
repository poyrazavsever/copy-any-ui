export type FishId = "bass" | "bream" | "mackerel" | "sardine" | "mullet" | "turbot" | "squid";

export type Cut = { name: string; cook: string };

export type Fish = {
  id: FishId;
  name: string;
  /** Whole price per kilo, in pence. */
  price: number;
  /** Whole weight for one person, in grams. */
  grams: number;
  caught: string;
  /** Always three: as it came, cleaned, and ready for the pan. */
  cuts: [Cut, Cut, Cut];
  /** Twelve letters, January first: b = best, s = in the shop, - = we leave it. */
  season: string;
  /** Drawing size: width and height of its view box. */
  size: [number, number];
  /** How it lies on the ice, in degrees. */
  tilt: number;
};

const BASS_WHOLE = "Salt it well and bake it at 200°C for 20 to 25 minutes, lemon inside.";
const BREAM_WHOLE = "Roast it on sliced potatoes at 200°C until the flesh leaves the bone.";
const MACKEREL_WHOLE = "Slash the sides and grill it hot, about five minutes a side.";
const SARDINE_WHOLE = "Coarse salt, very hot grill, two or three minutes a side.";
const MULLET_WHOLE = "Dust it with flour and fry it in olive oil, four minutes a side.";
const TURBOT_WHOLE = "Roast it on the bone at 200°C with butter, then spoon the butter over.";

export const FISH: Fish[] = [
  {
    id: "bass",
    name: "Sea bass",
    price: 2400,
    grams: 400,
    caught: "Rod and line, off the Garrow rocks",
    cuts: [
      { name: "Whole", cook: BASS_WHOLE },
      { name: "Gutted", cook: BASS_WHOLE },
      {
        name: "Filleted",
        cook: "Skin side down in a hot pan for four minutes, then turn it for one.",
      },
    ],
    season: "s--ssssbbbbs",
    size: [420, 150],
    tilt: -3,
  },
  {
    id: "bream",
    name: "Sea bream",
    price: 1950,
    grams: 400,
    caught: "Handline, inside the bay",
    cuts: [
      { name: "Whole", cook: BREAM_WHOLE },
      { name: "Gutted", cook: BREAM_WHOLE },
      {
        name: "Filleted",
        cook: "Fry it on the skin until crisp, then finish it with orange and butter.",
      },
    ],
    season: "-----sbbbbs-",
    size: [360, 190],
    tilt: 2,
  },
  {
    id: "mackerel",
    name: "Mackerel",
    price: 900,
    grams: 350,
    caught: "Handline and feathers, at first light",
    cuts: [
      { name: "Whole", cook: MACKEREL_WHOLE },
      { name: "Gutted", cook: MACKEREL_WHOLE },
      {
        name: "Filleted",
        cook: "Three minutes on the skin in a dry pan, then a spoon of mustard.",
      },
    ],
    season: "s---sssbbbbs",
    size: [420, 130],
    tilt: -4,
  },
  {
    id: "turbot",
    name: "Turbot",
    price: 3200,
    grams: 450,
    caught: "Tangle net, twelve miles out",
    cuts: [
      { name: "Whole", cook: TURBOT_WHOLE },
      { name: "Gutted", cook: TURBOT_WHOLE },
      { name: "Filleted", cook: "Steam it gently for six minutes and melt butter over it." },
    ],
    season: "bbs-----sbbb",
    size: [350, 300],
    tilt: -5,
  },
  {
    id: "squid",
    name: "Squid",
    price: 1450,
    grams: 200,
    caught: "Jigs under a lamp, at night",
    cuts: [
      { name: "Whole", cook: "Clean it at home, then stew it slowly in tomato for 45 minutes." },
      { name: "Cleaned", cook: "Score the inside and sear it for one minute a side, no longer." },
      { name: "Rings", cook: "Flour, hot oil, one minute, salt, lemon." },
    ],
    season: "bss----ssbbb",
    size: [460, 170],
    tilt: 3,
  },
  {
    id: "mullet",
    name: "Red mullet",
    price: 1800,
    grams: 300,
    caught: "Small trawler, on the sand",
    cuts: [
      { name: "Whole", cook: MULLET_WHOLE },
      { name: "Gutted", cook: MULLET_WHOLE },
      { name: "Filleted", cook: "Two minutes on the skin, one on the flesh, olive oil and thyme." },
    ],
    season: "ss-----sbbbb",
    size: [330, 130],
    tilt: 3,
  },
  {
    id: "sardine",
    name: "Sardine",
    price: 750,
    grams: 240,
    caught: "Ring net, after dark",
    cuts: [
      { name: "Whole", cook: SARDINE_WHOLE },
      { name: "Gutted", cook: SARDINE_WHOLE },
      {
        name: "Butterflied",
        cook: "Breadcrumbs, garlic, parsley, and five minutes under the grill.",
      },
    ],
    season: "ss----sbbbbs",
    size: [320, 100],
    tilt: -4,
  },
];

export const byId = (id: FishId) => FISH.find((f) => f.id === id) as Fish;

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
export const weight = (grams: number) =>
  grams < 1000 ? `${grams} g` : `${(grams / 1000).toFixed(2).replace(/0$/, "")} kg`;
export const cost = (fish: Fish, people: number) =>
  Math.round((fish.price * fish.grams * people) / 1000);

export const WORDS = ["none", "one", "two", "three", "four", "five", "six", "seven"];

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
];

/** The page is set on Thursday 15 October. */
export const TODAY_MONTH = 9;

export const PICKUP = [
  { day: "Today", date: "Thursday 15", from: 10, to: 16 },
  { day: "Tomorrow", date: "Friday 16", from: 8, to: 16 },
  { day: "Saturday", date: "Saturday 17", from: 8, to: 14 },
];

export const slots = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, i) => `${from + i}:00 to ${from + i + 1}:00`);

export const LUNCH: { fish: FishId; name: string; text: string; has: string; price: number }[] = [
  {
    fish: "sardine",
    name: "Sardines on toast",
    text: "Three from the grill, with tomato and parsley.",
    has: "Fish, gluten",
    price: 900,
  },
  {
    fish: "mackerel",
    name: "Mackerel bun",
    text: "Charred fillet, horseradish cream, cucumber.",
    has: "Fish, gluten, milk",
    price: 850,
  },
  {
    fish: "squid",
    name: "Squid and chips",
    text: "Rings in rice flour, lemon mayonnaise.",
    has: "Molluscs, egg, mustard",
    price: 1200,
  },
  {
    fish: "mullet",
    name: "Red mullet soup",
    text: "Saffron, fennel, and a slice of buttered bread.",
    has: "Fish, celery, gluten, milk",
    price: 1050,
  },
];

export const WEEK = ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const TOWNS = [
  { name: "Polgarrow", days: [0, 1, 2, 3, 4], by: "9:00" },
  { name: "St Breva", days: [0, 2, 4], by: "10:00" },
  { name: "Lanmorrow", days: [1, 3], by: "10:30" },
  { name: "Nansvallen", days: [0, 3, 4], by: "11:00" },
];
