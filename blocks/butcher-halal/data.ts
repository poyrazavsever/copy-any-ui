/** Prices are in pence, weights in grams, sizes in centimetres. Change them here and the page follows. */

export type DishId = "biryani" | "tagine" | "kofta" | "karahi" | "roast" | "soup" | "chops" | "pie";

export type Dish = {
  id: DishId;
  label: string;
  cut: string;
  bone: string;
  /** Short size, as it stands in the facts and in the basket. */
  size: string;
  /** Width of the sample piece, the length of the ruler under it. */
  cm: number;
  grams: number;
  perKilo: number;
  why: string;
};

export const DISHES: Dish[] = [
  {
    id: "biryani",
    label: "Biryani",
    cut: "Lamb shoulder",
    bone: "Bone in",
    size: "4 cm pieces",
    cm: 4,
    grams: 250,
    perKilo: 1350,
    why: "Shoulder stays juicy under the rice, and the bone seasons the whole pot.",
  },
  {
    id: "tagine",
    label: "Tagine",
    cut: "Beef shin",
    bone: "No bone",
    size: "5 cm pieces",
    cm: 5,
    grams: 200,
    perKilo: 1280,
    why: "Cut big, because shin shrinks. After three slow hours it falls apart with a spoon.",
  },
  {
    id: "kofta",
    label: "Kofta",
    cut: "Lamb mince",
    bone: "No bone",
    size: "3 cm fingers",
    cm: 3,
    grams: 160,
    perKilo: 1150,
    why: "Minced twice with a fifth fat, so it holds on to the skewer without egg or bread.",
  },
  {
    id: "karahi",
    label: "Karahi",
    cut: "Whole chicken",
    bone: "Bone in, skin off",
    size: "4 cm pieces",
    cm: 4,
    grams: 350,
    perKilo: 640,
    why: "Small pieces on the bone cook fast on a high flame and leave room for the sauce.",
  },
  {
    id: "roast",
    label: "Roast leg",
    cut: "Leg of lamb",
    bone: "Bone in",
    size: "Whole, ends off",
    cm: 6,
    grams: 400,
    perKilo: 1420,
    why: "We take off both ends so it fits a home oven. They go in the bag, for the gravy.",
  },
  {
    id: "soup",
    label: "Soup",
    cut: "Lamb neck",
    bone: "Bone in",
    size: "3 cm rings",
    cm: 3,
    grams: 200,
    perKilo: 980,
    why: "Sawn straight through, so the bone opens and gives the broth its body.",
  },
  {
    id: "chops",
    label: "Grilled chops",
    cut: "Rack of lamb",
    bone: "Bone in",
    size: "2.5 cm thick",
    cm: 2.5,
    grams: 270,
    perKilo: 1950,
    why: "One rib to a chop, three chops each. Thick enough to char and stay pink.",
  },
  {
    id: "pie",
    label: "Minced pie",
    cut: "Beef chuck",
    bone: "No bone",
    size: "1 cm, by knife",
    cm: 1,
    grams: 150,
    perKilo: 1220,
    why: "Chopped by hand instead of minced. The filling keeps its bite under the crust.",
  },
];

export const dishOf = (id: DishId) => DISHES.find((dish) => dish.id === id) as Dish;

/** What a dish costs for a number of people, to the penny. */
export const dishPence = (dish: Dish, people: number) =>
  Math.round((dish.perKilo * dish.grams * people) / 1000);

export type Pack = {
  id: string;
  name: string;
  inside: { dish: DishId; text: string; kilos: number }[];
  pence: number;
};

export const PACKS: Pack[] = [
  {
    id: "week",
    name: "Weekday pots",
    inside: [
      { dish: "biryani", text: "lamb shoulder, 4 cm", kilos: 1.5 },
      { dish: "tagine", text: "beef shin, 5 cm", kilos: 1.5 },
      { dish: "kofta", text: "lamb mince", kilos: 1 },
      { dish: "karahi", text: "chicken, 4 cm", kilos: 1 },
    ],
    pence: 5200,
  },
  {
    id: "grill",
    name: "Grill box",
    inside: [
      { dish: "chops", text: "lamb chops", kilos: 1.5 },
      { dish: "kofta", text: "lamb mince", kilos: 1.5 },
      { dish: "karahi", text: "chicken, 4 cm", kilos: 1 },
    ],
    pence: 4800,
  },
  {
    id: "soup",
    name: "Soup and stew",
    inside: [
      { dish: "soup", text: "lamb neck rings", kilos: 3 },
      { dish: "tagine", text: "beef shin, 5 cm", kilos: 1 },
    ],
    pence: 3800,
  },
  {
    id: "mince",
    name: "All minced",
    inside: [
      { dish: "kofta", text: "lamb, minced twice", kilos: 3 },
      { dish: "pie", text: "beef chuck, by knife", kilos: 2 },
    ],
    pence: 5300,
  },
];

export const packKilos = (pack: Pack) => pack.inside.reduce((sum, part) => sum + part.kilos, 0);
export const packLoose = (pack: Pack) =>
  Math.round(pack.inside.reduce((sum, part) => sum + part.kilos * dishOf(part.dish).perKilo, 0));

export const SPICES = [
  { id: "cumin", name: "Cumin", pence: 180, heap: "#a8763a", light: "#c4935a", ink: "#23150a" },
  { id: "sumac", name: "Sumac", pence: 260, heap: "#7c1430", light: "#9c2a48", ink: "#ffffff" },
  {
    id: "turmeric",
    name: "Turmeric",
    pence: 170,
    heap: "#eda81c",
    light: "#fbc552",
    ink: "#23150a",
  },
  { id: "paprika", name: "Paprika", pence: 190, heap: "#c2371d", light: "#dc5a3b", ink: "#ffffff" },
  {
    id: "coriander",
    name: "Coriander",
    pence: 170,
    heap: "#c9ad72",
    light: "#dfc794",
    ink: "#23150a",
  },
  {
    id: "pepper",
    name: "Black pepper",
    pence: 240,
    heap: "#3b3a35",
    light: "#57554d",
    ink: "#ffffff",
  },
];

export const BREADS = [
  { id: "khobz", name: "Khobz", note: "5 rounds, baked this morning", pence: 160 },
  { id: "naan", name: "Naan", note: "3 long ones, sesame on top", pence: 240 },
  { id: "lavash", name: "Lavash", note: "4 thin sheets, for wrapping", pence: 220 },
  { id: "rice", name: "Aged basmati", note: "5 kg sack", pence: 1150 },
];

export const DELIVERY = { fee: 300, freeFrom: 4500 };

export const EID = {
  perKilo: 1190,
  deposit: 4000,
  shares: [
    { id: "whole", name: "Whole lamb", kilos: 18 },
    { id: "half", name: "Half lamb", kilos: 9 },
  ],
  /** Left for the shop: fill in a day as text, for example "Monday, 20:00", and it shows on the page. */
  dates: [
    { name: "Last orders", day: null as string | null },
    { name: "Cutting", day: null as string | null },
    { name: "Collection", day: null as string | null },
  ],
};

/** Opening times as hours of the day; Friday has two halves. */
export const WEEK = [
  { day: "Monday", open: [[9, 19]] },
  { day: "Tuesday", open: [[9, 19]] },
  { day: "Wednesday", open: [[9, 19]] },
  { day: "Thursday", open: [[9, 19]] },
  {
    day: "Friday",
    open: [
      [9, 13],
      [14.5, 20],
    ],
  },
  { day: "Saturday", open: [[8, 19]] },
  { day: "Sunday", open: [[10, 16]] },
];

export const clock = (hour: number) =>
  `${Math.floor(hour)}:${String(Math.round((hour % 1) * 60)).padStart(2, "0")}`;
export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
export const weight = (grams: number) =>
  grams < 1000 ? `${grams} g` : `${Number((grams / 1000).toFixed(2))} kg`;
