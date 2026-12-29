export type Allergen = "milk" | "nuts" | "eggs" | "wheat" | "soya";
export const ALLERGENS: Allergen[] = ["milk", "nuts", "eggs", "wheat", "soya"];

/** Light, middle and dark of one ice cream, for the tub and the scoop. */
export type Tones = [light: string, base: string, dark: string];

export type Flavour = {
  id: string;
  name: string;
  tones: Tones;
  has: Allergen[];
  vegan: boolean;
  /** Minutes in the shade before a cone of it starts to drip. */
  holds: number;
  wave: "fold" | "slant" | "wide";
  top?: { kind: "crumbs" | "shards" | "ripple"; colour: string };
};

export const FLAVOURS: Flavour[] = [
  {
    id: "pistachio",
    name: "Pistachio",
    tones: ["#dbe09a", "#b4bd63", "#7f8a35"],
    has: ["milk", "nuts"],
    vegan: false,
    holds: 12,
    wave: "fold",
    top: { kind: "crumbs", colour: "#5f7423" },
  },
  {
    id: "strawberry",
    name: "Strawberry",
    tones: ["#ff9aa6", "#f0596f", "#b82f48"],
    has: [],
    vegan: true,
    holds: 8,
    wave: "slant",
  },
  {
    id: "fior",
    name: "Fior di latte",
    tones: ["#ffffff", "#fbf3e4", "#d8c7ab"],
    has: ["milk"],
    vegan: false,
    holds: 11,
    wave: "wide",
  },
  {
    id: "chocolate",
    name: "Dark chocolate",
    tones: ["#8a5340", "#57291c", "#2f120b"],
    has: [],
    vegan: true,
    holds: 13,
    wave: "fold",
  },
  {
    id: "lemon",
    name: "Lemon",
    tones: ["#fffbd0", "#f8e885", "#d6b93c"],
    has: [],
    vegan: true,
    holds: 7,
    wave: "slant",
  },
  {
    id: "hazelnut",
    name: "Hazelnut",
    tones: ["#dfb88f", "#b98657", "#815330"],
    has: ["milk", "nuts"],
    vegan: false,
    holds: 12,
    wave: "wide",
    top: { kind: "crumbs", colour: "#6a3c1e" },
  },
  {
    id: "amarena",
    name: "Sour cherry",
    tones: ["#fff6f1", "#f9dfd8", "#d6a59f"],
    has: ["milk"],
    vegan: false,
    holds: 10,
    wave: "fold",
    top: { kind: "ripple", colour: "#8c1230" },
  },
  {
    id: "mango",
    name: "Mango",
    tones: ["#ffd37a", "#fba935", "#cd7413"],
    has: [],
    vegan: true,
    holds: 8,
    wave: "slant",
  },
  {
    id: "stracciatella",
    name: "Stracciatella",
    tones: ["#ffffff", "#f8eedd", "#d3c0a4"],
    has: ["milk", "soya"],
    vegan: false,
    holds: 11,
    wave: "slant",
    top: { kind: "shards", colour: "#4a2015" },
  },
  {
    id: "blackcurrant",
    name: "Blackcurrant",
    tones: ["#b2648f", "#7d2c5c", "#4c1337"],
    has: [],
    vegan: true,
    holds: 7,
    wave: "wide",
  },
  {
    id: "custard",
    name: "Egg custard",
    tones: ["#fff0ba", "#f8d983", "#d3a544"],
    has: ["milk", "eggs"],
    vegan: false,
    holds: 10,
    wave: "fold",
  },
  {
    id: "coffee",
    name: "Coffee",
    tones: ["#d2a682", "#a87650", "#70452a"],
    has: ["milk"],
    vegan: false,
    holds: 10,
    wave: "slant",
  },
  {
    id: "mint",
    name: "Garden mint",
    tones: ["#f0faec", "#cfe8cd", "#98bd9a"],
    has: ["milk"],
    vegan: false,
    holds: 10,
    wave: "wide",
  },
  {
    id: "caramel",
    name: "Salted caramel",
    tones: ["#f3c27f", "#d9954a", "#a0601f"],
    has: ["milk"],
    vegan: false,
    holds: 9,
    wave: "fold",
    top: { kind: "ripple", colour: "#8a4310" },
  },
  {
    id: "biscuit",
    name: "Brown biscuit",
    tones: ["#f1dbb8", "#dcbb8b", "#ab834f"],
    has: ["milk", "wheat"],
    vegan: false,
    holds: 10,
    wave: "slant",
    top: { kind: "crumbs", colour: "#8b5627" },
  },
  {
    id: "quince",
    name: "Quince",
    tones: ["#ffd9c0", "#f3ad88", "#c4744c"],
    has: [],
    vegan: true,
    holds: 8,
    wave: "wide",
  },
];

export const byId = (id: string) => FLAVOURS.find((f) => f.id === id) as Flavour;

export const MAX = 4;
/** Price of one, two, three and four scoops. A cone or a cup costs the same. */
export const PRICES = [3.2, 4.8, 6.2, 7.4];
export type Vessel = "cone" | "cup";

/** When it drips, how long it takes to eat, and what that means for you. */
export function hurry(ids: string[], vessel: Vessel, sun: boolean) {
  const softest = Math.min(...ids.map((id) => byId(id).holds));
  const drips = Math.round(softest * (vessel === "cup" ? 1.5 : 1) * (sun ? 0.6 : 1));
  const eating = ids.length * 3;
  const spare = drips - eating;
  const verdict =
    spare >= 4 ? "No rush at all." : spare >= 0 ? "Keep a steady lick." : "Hurry. Lick low first.";
  return { drips, eating, spare, verdict };
}

export const CANDIDATES: { id: string; name: string; note: string; tones: Tones }[] = [
  {
    id: "honey",
    name: "Burnt honey",
    note: "with toasted sesame",
    tones: ["#ffd98a", "#e8a02f", "#a9640f"],
  },
  {
    id: "rhubarb",
    name: "Rhubarb",
    note: "and a spoon of custard",
    tones: ["#fff0ee", "#ffc9c9", "#d98591"],
  },
  {
    id: "bread",
    name: "Brown bread",
    note: "crumbs baked in sugar",
    tones: ["#e2bd92", "#b98453", "#7b4e29"],
  },
  {
    id: "plum",
    name: "Plum",
    note: "and star anise",
    tones: ["#c087b4", "#8a4480", "#55214f"],
  },
];

export const BOXES = [
  { id: "half", name: "Half litre", fits: "3 flavours", price: 9.5, holds: 25 },
  { id: "three", name: "750 ml", fits: "4 flavours", price: 13, holds: 35 },
  { id: "litre", name: "One litre", fits: "5 flavours", price: 16.5, holds: 45 },
];
export const BAG = { price: 2.5, adds: 40 };

export const PARTY = { visit: 150, guest: 3, min: 20, max: 150 };

export const pounds = (n: number) => `£${n.toFixed(2)}`;

export const list = (words: string[]) =>
  words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
