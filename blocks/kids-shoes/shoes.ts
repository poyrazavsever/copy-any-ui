export type Season = "summer" | "winter" | "all year";
export type Closure = "straps" | "laces" | "a buckle" | "nothing to fasten";

export type Colour = { name: string; main: string; trim: string };

export type ShoeId =
  | "dash"
  | "lark"
  | "puddle"
  | "button"
  | "skipper"
  | "moss"
  | "pebble"
  | "drift"
  | "tide"
  | "tug"
  | "monday"
  | "hum";

export type Shoe = {
  id: ShoeId;
  name: string;
  what: string;
  season: Season;
  closure: Closure;
  from: number;
  to: number;
  price: number;
  note: string;
  colours: Colour[];
};

const TOMATO = "#e2432a";
const SKY = "#4fb0ea";
const NAVY = "#20406e";
const LEAF = "#2f8f43";
const SUN = "#f6c22f";
const TAN = "#b87440";
const WHITE = "#ffffff";
const PINK = "#f2a0b5";

export const SHOES: Shoe[] = [
  {
    id: "dash",
    name: "Dash",
    what: "Runner",
    season: "all year",
    closure: "straps",
    from: 22,
    to: 35,
    price: 42,
    note: "Two straps a four-year-old can do alone. The toe is rubber because toes are brakes.",
    colours: [
      { name: "Tomato", main: TOMATO, trim: WHITE },
      { name: "Sky", main: SKY, trim: NAVY },
      { name: "Leaf", main: LEAF, trim: SUN },
    ],
  },
  {
    id: "lark",
    name: "Lark",
    what: "Open sandal",
    season: "summer",
    closure: "straps",
    from: 20,
    to: 32,
    price: 34,
    note: "Three straps that open flat, so a wide foot goes in from above. Fine in the paddling pool.",
    colours: [
      { name: "Navy", main: NAVY, trim: TOMATO },
      { name: "Tan", main: TAN, trim: WHITE },
    ],
  },
  {
    id: "puddle",
    name: "Puddle",
    what: "Wellington",
    season: "winter",
    closure: "nothing to fasten",
    from: 21,
    to: 35,
    price: 24,
    note: "Natural rubber, cotton inside, and a wide top for pulling on over trousers.",
    colours: [
      { name: "Sun", main: SUN, trim: WHITE },
      { name: "Leaf", main: LEAF, trim: WHITE },
      { name: "Tomato", main: TOMATO, trim: WHITE },
    ],
  },
  {
    id: "button",
    name: "Button",
    what: "Bar shoe",
    season: "all year",
    closure: "a buckle",
    from: 21,
    to: 33,
    price: 46,
    note: "Soft leather with a round toe. The bar has five holes, so it follows a high instep.",
    colours: [
      { name: "Tomato", main: TOMATO, trim: WHITE },
      { name: "Navy", main: NAVY, trim: WHITE },
      { name: "Pink", main: PINK, trim: WHITE },
    ],
  },
  {
    id: "skipper",
    name: "Skipper",
    what: "Canvas shoe",
    season: "summer",
    closure: "laces",
    from: 24,
    to: 35,
    price: 29,
    note: "Cotton canvas, washes at thirty degrees. Good laces to learn a bow on.",
    colours: [
      { name: "Sky", main: SKY, trim: WHITE },
      { name: "Navy", main: NAVY, trim: WHITE },
      { name: "Sun", main: SUN, trim: WHITE },
    ],
  },
  {
    id: "moss",
    name: "Moss",
    what: "Walking boot",
    season: "winter",
    closure: "laces",
    from: 25,
    to: 35,
    price: 58,
    note: "Waterproof lining, deep tread, and light enough for a child to forget about.",
    colours: [
      { name: "Leaf", main: LEAF, trim: SUN },
      { name: "Tan", main: TAN, trim: TOMATO },
    ],
  },
  {
    id: "pebble",
    name: "Pebble",
    what: "First shoe",
    season: "all year",
    closure: "straps",
    from: 19,
    to: 24,
    price: 38,
    note: "Bends in your hand like a glove. For the weeks after the first steps outdoors.",
    colours: [
      { name: "Sky", main: SKY, trim: WHITE },
      { name: "Pink", main: PINK, trim: TOMATO },
      { name: "Tan", main: TAN, trim: WHITE },
    ],
  },
  {
    id: "drift",
    name: "Drift",
    what: "Snow boot",
    season: "winter",
    closure: "straps",
    from: 22,
    to: 34,
    price: 49,
    note: "Wool lining you can take out and dry overnight. One big strap that works in mittens.",
    colours: [
      { name: "Navy", main: NAVY, trim: SKY },
      { name: "Tomato", main: TOMATO, trim: NAVY },
    ],
  },
  {
    id: "tide",
    name: "Tide",
    what: "T-bar",
    season: "summer",
    closure: "a buckle",
    from: 20,
    to: 31,
    price: 39,
    note: "Closed at the toe, open at the sides. For climbing frames in July.",
    colours: [
      { name: "Leaf", main: LEAF, trim: WHITE },
      { name: "Navy", main: NAVY, trim: WHITE },
      { name: "Tan", main: TAN, trim: WHITE },
    ],
  },
  {
    id: "tug",
    name: "Tug",
    what: "Pull-on boot",
    season: "all year",
    closure: "nothing to fasten",
    from: 23,
    to: 35,
    price: 52,
    note: "Elastic at both ankles and a loop at the back. On in four seconds, timed at the door.",
    colours: [
      { name: "Tan", main: TAN, trim: NAVY },
      { name: "Navy", main: NAVY, trim: TOMATO },
    ],
  },
  {
    id: "monday",
    name: "Monday",
    what: "School shoe",
    season: "all year",
    closure: "straps",
    from: 26,
    to: 35,
    price: 44,
    note: "Dark, plain, allowed everywhere. Leather that takes polish and hides Friday.",
    colours: [
      { name: "Ink", main: "#27323c", trim: "#4c5b68" },
      { name: "Navy", main: NAVY, trim: "#456797" },
    ],
  },
  {
    id: "hum",
    name: "Hum",
    what: "Slip-on",
    season: "summer",
    closure: "nothing to fasten",
    from: 22,
    to: 33,
    price: 26,
    note: "Striped canvas on a flat sole. Lives by the back door and goes to the beach.",
    colours: [
      { name: "Tomato", main: TOMATO, trim: WHITE },
      { name: "Sky", main: SKY, trim: WHITE },
    ],
  },
];

export const SEASONS: Season[] = ["summer", "winter", "all year"];
export const CLOSURES: Closure[] = ["straps", "laces", "a buckle", "nothing to fasten"];

export function shoeById(id: ShoeId) {
  return SHOES.find((x) => x.id === id) as Shoe;
}

/** Pairs somebody grew out of before they wore them out. */
export const USED: { id: ShoeId; colour: number; size: number; price: number; story: string }[] = [
  { id: "puddle", colour: 1, size: 24, price: 8, story: "One wet spring" },
  { id: "button", colour: 1, size: 27, price: 15, story: "Two weddings and a party" },
  { id: "drift", colour: 1, size: 29, price: 18, story: "Nine days of snow" },
];

export const REPAIRS = [
  { job: "New straps", detail: "The hook side wears out first", price: 6, wait: "While you wait" },
  { job: "Toe cap", detail: "Rubber, glued over the scuffed one", price: 9, wait: "Two days" },
  { job: "Stitching", detail: "A seam that has let go", price: 7, wait: "Two days" },
  { job: "Buckle or zip", detail: "Matched as closely as we can", price: 8, wait: "One week" },
];
